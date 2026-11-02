import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq } from "drizzle-orm";
import * as Articles from "+articles";
import * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    | Articles.Aggregates.ArticleEventType
    | Articles.Events.ArticleFavoriteAddedEventType
    | Articles.Events.ArticleFavoriteRemovedEventType
    | Auth.Events.AccountDeletedEventType
  >;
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
      Articles.Events.ARTICLE_FAVORITE_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleFavoriteAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_FAVORITE_REMOVED_EVENT,
      deps.EventHandler.handle(this.onArticleFavoriteRemovedEvent.bind(this)),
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
      host: Articles.VO.ArticleUrl.fromValue(event.payload.url).host(),
      commentsUrl: event.payload.commentsUrl,
      title: event.payload.title,
      description: event.payload.description,
      readingTime: event.payload.readingTime,
      kind: event.payload.kind,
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

  async onArticleFavoriteAddedEvent(event: Articles.Events.ArticleFavoriteAddedEventType) {
    await db
      .insert(Schema.articleFavorites)
      .values({
        articleId: event.payload.articleId,
        userId: event.payload.requesterId,
        addedAt: event.createdAt,
      })
      .onConflictDoNothing();
  }

  async onArticleFavoriteRemovedEvent(event: Articles.Events.ArticleFavoriteRemovedEventType) {
    await db
      .delete(Schema.articleFavorites)
      .where(
        and(
          eq(Schema.articleFavorites.articleId, event.payload.articleId),
          eq(Schema.articleFavorites.userId, event.payload.requesterId),
        ),
      );
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db.delete(Schema.articles).where(eq(Schema.articles.userId, event.payload.userId));
    await db.delete(Schema.articleFavorites).where(eq(Schema.articleFavorites.userId, event.payload.userId));
  }
}
