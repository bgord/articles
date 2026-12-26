import type * as bg from "@bgord/bun";
import { eq } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Assessments from "+assessments";
import * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<Articles.Events.ArticleOpenedEventType | Auth.Events.AccountDeletedEventType>;
  EventHandler: bg.EventHandlerStrategy;
  InterestModel: Assessments.Ports.InterestModelPort<unknown>;
};

export class AssessmentsProjector {
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_OPENED_EVENT,
      deps.EventHandler.handle(this.onArticleOpenedEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onArticleOpenedEvent(event: Articles.Events.ArticleOpenedEventType) {
    await db
      .insert(Schema.articleOpens)
      .values({
        articleId: event.payload.articleId,
        userId: event.payload.requesterId,
        firstOpenedAt: event.createdAt,
      })
      .onConflictDoNothing();
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db
      .delete(Schema.articleClickbaits)
      .where(eq(Schema.articleClickbaits.userId, event.payload.userId));
    await db.delete(Schema.articleInterests).where(eq(Schema.articleInterests.userId, event.payload.userId));
    await db.delete(Schema.articleOpens).where(eq(Schema.articleOpens.userId, event.payload.userId));
    await this.deps.InterestModel.forget(event.payload.userId);
  }
}
