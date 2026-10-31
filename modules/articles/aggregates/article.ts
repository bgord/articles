import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Events from "+articles/events";
import * as Invariants from "+articles/invariants";
import * as VO from "+articles/value-objects";

export type ArticleEventType =
  | Events.ArticleAddedEventType
  | Events.ArticleReadEventType
  | Events.ArticleDismissedEventType
  | Events.ArticleRestoredEventType
  | Events.ArticleDeliveredEventType;

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
};

export class Article {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<ArticleEventType>({
    [Events.ARTICLE_ADDED_EVENT]: Events.ArticleAddedEvent,
    [Events.ARTICLE_READ_EVENT]: Events.ArticleReadEvent,
    [Events.ARTICLE_DISMISSED_EVENT]: Events.ArticleDismissedEvent,
    [Events.ARTICLE_RESTORED_EVENT]: Events.ArticleRestoredEvent,
    [Events.ARTICLE_DELIVERED_EVENT]: Events.ArticleDeliveredEvent,
  });
  // Stryker restore all

  readonly id: VO.ArticleIdType;
  revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  private status = VO.ArticleStatusEnum.initial;
  private userId?: Auth.VO.UserIdType;
  url!: VO.ArticleUrlValueType;

  private readonly pending: Array<ArticleEventType> = [];

  private constructor(
    id: VO.ArticleIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(id: VO.ArticleIdType, events: ReadonlyArray<ArticleEventType>, deps: Dependencies): Article {
    const article = new Article(id, deps);

    events.forEach((event) => article.apply(event));

    Invariants.ArticleExists.enforce({ status: article.status });

    return article;
  }

  static add(
    articleId: VO.ArticleIdType,
    url: VO.ArticleUrl,
    commentsUrl: VO.ArticleUrlValueType | undefined,
    title: VO.ArticleTitleType | undefined,
    description: VO.ArticleDescriptionType | undefined,
    readingTime: tools.IntegerPositiveType | undefined,
    kind: VO.ArticleKindEnum,
    source: VO.ArticleSourceType,
    userId: Auth.VO.UserIdType,
    deps: Dependencies,
  ): Article {
    const article = new Article(articleId, deps);

    const ArticleAddedEvent = bg.event(
      Events.ArticleAddedEvent,
      Article.getStream(articleId),
      { articleId, url: url.get(), commentsUrl, title, description, readingTime, kind, source, userId },
      deps,
    );

    article.record(ArticleAddedEvent);

    return article;
  }

  read(requesterId: Auth.VO.UserIdType) {
    Invariants.ArticleBelongsToUser.enforce({ userId: this.userId, requesterId });
    Invariants.ArticleIsUnread.enforce({ status: this.status });

    const event = bg.event(
      Events.ArticleReadEvent,
      Article.getStream(this.id),
      { articleId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  dismiss(requesterId: Auth.VO.UserIdType) {
    Invariants.ArticleBelongsToUser.enforce({ userId: this.userId, requesterId });
    Invariants.ArticleIsUnread.enforce({ status: this.status });

    const event = bg.event(
      Events.ArticleDismissedEvent,
      Article.getStream(this.id),
      { articleId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  restore(requesterId: Auth.VO.UserIdType) {
    Invariants.ArticleBelongsToUser.enforce({ userId: this.userId, requesterId });
    Invariants.ArticleIsRestorable.enforce({ status: this.status });

    const event = bg.event(
      Events.ArticleRestoredEvent,
      Article.getStream(this.id),
      { articleId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  deliver(requesterId: Auth.VO.UserIdType) {
    Invariants.ArticleBelongsToUser.enforce({ userId: this.userId, requesterId });
    if (this.status !== VO.ArticleStatusEnum.unread) return;

    const event = bg.event(
      Events.ArticleDeliveredEvent,
      Article.getStream(this.id),
      { articleId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  pullEvents(): ReadonlyArray<ArticleEventType> {
    const events = [...this.pending];

    this.pending.length = 0;

    return events;
  }

  private record(event: ArticleEventType): void {
    this.apply(event);
    this.pending.push(event);
  }

  private apply(event: ArticleEventType): void {
    this.revision = new tools.Revision(event.revision ?? this.revision.next().value);

    switch (event.name) {
      case Events.ARTICLE_ADDED_EVENT: {
        this.status = VO.ArticleStatusEnum.unread;
        this.userId = event.payload.userId;
        this.url = event.payload.url;
        break;
      }

      // Stryker disable next-line ConditionalExpression: read and dismissed are indistinguishable through every invariant
      case Events.ARTICLE_READ_EVENT: {
        this.status = VO.ArticleStatusEnum.read;
        break;
      }

      case Events.ARTICLE_DISMISSED_EVENT: {
        this.status = VO.ArticleStatusEnum.dismissed;
        break;
      }

      case Events.ARTICLE_RESTORED_EVENT: {
        this.status = VO.ArticleStatusEnum.unread;
        break;
      }

      case Events.ARTICLE_DELIVERED_EVENT: {
        this.status = VO.ArticleStatusEnum.delivered;
        break;
      }
    }
  }

  static getStream(id: VO.ArticleIdType): bg.EventStreamType {
    return v.parse(bg.EventStream, `article_${id}`);
  }
}
