import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as ArticlesVO from "+articles/value-objects";
import * as Events from "+newspapers/events";
import * as Invariants from "+newspapers/invariants";
import * as VO from "+newspapers/value-objects";

export type NewspaperEventType =
  Events.NewspaperScheduledEventType | Events.NewspaperSentEventType | Events.NewspaperFailedEventType;

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
};

export class Newspaper {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<NewspaperEventType>({
    [Events.NEWSPAPER_SCHEDULED_EVENT]: Events.NewspaperScheduledEvent,
    [Events.NEWSPAPER_SENT_EVENT]: Events.NewspaperSentEvent,
    [Events.NEWSPAPER_FAILED_EVENT]: Events.NewspaperFailedEvent,
  });
  // Stryker restore all

  readonly id: VO.NewspaperIdType;
  revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  status?: VO.NewspaperStatusEnum;
  userId!: Auth.VO.UserIdType;
  articleIds!: ReadonlyArray<ArticlesVO.ArticleIdType>;
  createdAt!: tools.Timestamp;

  private readonly pending: Array<NewspaperEventType> = [];

  private constructor(
    id: VO.NewspaperIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(
    id: VO.NewspaperIdType,
    events: ReadonlyArray<NewspaperEventType>,
    deps: Dependencies,
  ): Newspaper {
    const newspaper = new Newspaper(id, deps);

    events.forEach((event) => newspaper.apply(event));

    Invariants.NewspaperExists.enforce({ status: newspaper.status });

    return newspaper;
  }

  static schedule(
    newspaperId: VO.NewspaperIdType,
    articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>,
    userId: Auth.VO.UserIdType,
    deps: Dependencies,
  ): Newspaper {
    Invariants.NewspaperArticleCount.enforce({ count: tools.Int.nonNegative(articleIds.length) });
    Invariants.NewspaperArticlesAreDistinct.enforce({ articleIds });

    const newspaper = new Newspaper(newspaperId, deps);

    const event = bg.event(
      Events.NewspaperScheduledEvent,
      Newspaper.getStream(newspaperId),
      { newspaperId, articleIds: [...articleIds], userId },
      deps,
    );

    newspaper.record(event);

    return newspaper;
  }

  send(articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>) {
    Invariants.NewspaperIsScheduled.enforce({ status: this.status });

    const event = bg.event(
      Events.NewspaperSentEvent,
      Newspaper.getStream(this.id),
      { newspaperId: this.id, articleIds: [...articleIds], userId: this.userId },
      this.deps,
    );

    this.record(event);
  }

  fail(reason: VO.NewspaperFailureReasonType) {
    Invariants.NewspaperIsScheduled.enforce({ status: this.status });

    const event = bg.event(
      Events.NewspaperFailedEvent,
      Newspaper.getStream(this.id),
      { newspaperId: this.id, userId: this.userId, reason },
      this.deps,
    );

    this.record(event);
  }

  pullEvents(): ReadonlyArray<NewspaperEventType> {
    const events = [...this.pending];

    this.pending.length = 0;

    return events;
  }

  private record(event: NewspaperEventType): void {
    this.apply(event);
    this.pending.push(event);
  }

  private apply(event: NewspaperEventType): void {
    this.revision = new tools.Revision(event.revision ?? this.revision.next().value);

    switch (event.name) {
      case Events.NEWSPAPER_SCHEDULED_EVENT: {
        this.status = VO.NewspaperStatusEnum.scheduled;
        this.userId = event.payload.userId;
        this.articleIds = event.payload.articleIds;
        this.createdAt = tools.Timestamp.fromValueSafe(event.createdAt);
        break;
      }

      // Stryker disable next-line ConditionalExpression: sent and failed are indistinguishable through every invariant
      case Events.NEWSPAPER_SENT_EVENT: {
        this.status = VO.NewspaperStatusEnum.sent;
        break;
      }

      case Events.NEWSPAPER_FAILED_EVENT: {
        this.status = VO.NewspaperStatusEnum.failed;
        break;
      }
    }
  }

  static getStream(id: VO.NewspaperIdType): bg.EventStreamType {
    return VO.NewspaperStream.of(id);
  }
}
