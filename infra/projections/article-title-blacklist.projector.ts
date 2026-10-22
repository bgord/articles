import type * as bg from "@bgord/bun";
import { and, eq } from "drizzle-orm";
import * as Articles from "+articles";
import * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    | Articles.Events.ArticleTitleBlacklistTokenAddedEventType
    | Articles.Events.ArticleTitleBlacklistTokenRemovedEventType
    | Auth.Events.AccountDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class ArticleTitleBlacklistProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleTitleBlacklistTokenAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVED_EVENT,
      deps.EventHandler.handle(this.onArticleTitleBlacklistTokenRemovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onArticleTitleBlacklistTokenAddedEvent(
    event: Articles.Events.ArticleTitleBlacklistTokenAddedEventType,
  ) {
    await db.insert(Schema.titleBlacklist).values({
      userId: event.payload.userId,
      token: event.payload.token,
      createdAt: event.createdAt,
    });
  }

  async onArticleTitleBlacklistTokenRemovedEvent(
    event: Articles.Events.ArticleTitleBlacklistTokenRemovedEventType,
  ) {
    await db
      .delete(Schema.titleBlacklist)
      .where(
        and(
          eq(Schema.titleBlacklist.userId, event.payload.userId),
          eq(Schema.titleBlacklist.token, event.payload.token),
        ),
      );
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db.delete(Schema.titleBlacklist).where(eq(Schema.titleBlacklist.userId, event.payload.userId));
  }
}
