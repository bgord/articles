import type * as bg from "@bgord/bun";
import { and, eq } from "drizzle-orm";
import * as Articles from "+articles";
import * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    | Articles.Events.ArticleHostBlacklistHostAddedEventType
    | Articles.Events.ArticleHostBlacklistHostRemovedEventType
    | Auth.Events.AccountDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class ArticleHostBlacklistProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_HOST_BLACKLIST_HOST_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleHostBlacklistHostAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_HOST_BLACKLIST_HOST_REMOVED_EVENT,
      deps.EventHandler.handle(this.onArticleHostBlacklistHostRemovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onArticleHostBlacklistHostAddedEvent(event: Articles.Events.ArticleHostBlacklistHostAddedEventType) {
    await db.insert(Schema.hostBlacklist).values({
      userId: event.payload.userId,
      host: event.payload.host,
      createdAt: event.createdAt,
    });
  }

  async onArticleHostBlacklistHostRemovedEvent(
    event: Articles.Events.ArticleHostBlacklistHostRemovedEventType,
  ) {
    await db
      .delete(Schema.hostBlacklist)
      .where(
        and(
          eq(Schema.hostBlacklist.userId, event.payload.userId),
          eq(Schema.hostBlacklist.host, event.payload.host),
        ),
      );
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db.delete(Schema.hostBlacklist).where(eq(Schema.hostBlacklist.userId, event.payload.userId));
  }
}
