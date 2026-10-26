import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import * as Articles from "+articles";
import * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<Articles.Aggregates.ArticleEventType | Auth.Events.AccountDeletedEventType>;
  EventHandler: bg.EventHandlerStrategy;
};

export class ArticlesProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_READ_EVENT,
      deps.EventHandler.handle(this.onArticleReadEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_DISMISSED_EVENT,
      deps.EventHandler.handle(this.onArticleDismissedEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_RESTORED_EVENT,
      deps.EventHandler.handle(this.onArticleRestoredEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_DELIVERED_EVENT,
      deps.EventHandler.handle(this.onArticleDeliveredEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onArticleAddedEvent(event: Articles.Events.ArticleAddedEventType) {
    await db.insert(Schema.articles).values({
      id: event.payload.articleId,
      url: event.payload.url,
      commentsUrl: event.payload.commentsUrl,
      title: event.payload.title,
      description: event.payload.description,
      readingTime: event.payload.readingTime,
      source: event.payload.source.type,
      sourceId:
        event.payload.source.type === Articles.VO.ArticleSourceTypeEnum.rss
          ? event.payload.source.sourceId
          : null,
      status: Articles.VO.ArticleStatusEnum.unread,
      revision: event.revision ?? tools.Revision.INITIAL,
      userId: event.payload.userId,
      createdAt: event.createdAt,
      updatedAt: event.createdAt,
    });
  }

  async onArticleReadEvent(event: Articles.Events.ArticleReadEventType) {
    await db
      .update(Schema.articles)
      .set({
        status: Articles.VO.ArticleStatusEnum.read,
        revision: event.revision,
        updatedAt: event.createdAt,
      })
      .where(
        and(
          eq(Schema.articles.id, event.payload.articleId),
          eq(Schema.articles.userId, event.payload.requesterId),
        ),
      );
  }

  async onArticleDismissedEvent(event: Articles.Events.ArticleDismissedEventType) {
    await db
      .update(Schema.articles)
      .set({
        status: Articles.VO.ArticleStatusEnum.dismissed,
        revision: event.revision,
        updatedAt: event.createdAt,
      })
      .where(
        and(
          eq(Schema.articles.id, event.payload.articleId),
          eq(Schema.articles.userId, event.payload.requesterId),
        ),
      );
  }

  async onArticleRestoredEvent(event: Articles.Events.ArticleRestoredEventType) {
    await db
      .update(Schema.articles)
      .set({
        status: Articles.VO.ArticleStatusEnum.unread,
        revision: event.revision,
        updatedAt: event.createdAt,
      })
      .where(
        and(
          eq(Schema.articles.id, event.payload.articleId),
          eq(Schema.articles.userId, event.payload.requesterId),
        ),
      );
  }

  async onArticleDeliveredEvent(event: Articles.Events.ArticleDeliveredEventType) {
    await db
      .update(Schema.articles)
      .set({
        status: Articles.VO.ArticleStatusEnum.delivered,
        revision: event.revision,
        updatedAt: event.createdAt,
      })
      .where(
        and(
          eq(Schema.articles.id, event.payload.articleId),
          eq(Schema.articles.userId, event.payload.requesterId),
        ),
      );
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db.delete(Schema.articles).where(eq(Schema.articles.userId, event.payload.userId));
  }
}
