import type * as bg from "@bgord/bun";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    | Newspapers.Events.NewspaperScheduledEventType
    | Newspapers.Events.NewspaperSentEventType
    | Newspapers.Events.NewspaperFailedEventType
    | Auth.Events.AccountDeletedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class NewspapersProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Newspapers.Events.NEWSPAPER_SCHEDULED_EVENT,
      deps.EventHandler.handle(this.onNewspaperScheduledEvent.bind(this)),
    );
    deps.EventBus.on(
      Newspapers.Events.NEWSPAPER_SENT_EVENT,
      deps.EventHandler.handle(this.onNewspaperSentEvent.bind(this)),
    );
    deps.EventBus.on(
      Newspapers.Events.NEWSPAPER_FAILED_EVENT,
      deps.EventHandler.handle(this.onNewspaperFailedEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onNewspaperScheduledEvent(event: Newspapers.Events.NewspaperScheduledEventType) {
    await db.insert(Schema.newspapers).values({
      id: event.payload.newspaperId,
      userId: event.payload.userId,
      status: Newspapers.VO.NewspaperStatusEnum.scheduled,
      createdAt: event.createdAt,
      updatedAt: event.createdAt,
    });

    await db
      .insert(Schema.newspaperArticles)
      .values(
        event.payload.articleIds.map((articleId) => ({ newspaperId: event.payload.newspaperId, articleId })),
      );

    await db
      .update(Schema.articles)
      .set({ reservedBy: event.payload.newspaperId, reservedAt: event.createdAt })
      .where(inArray(Schema.articles.id, event.payload.articleIds));
  }

  async onNewspaperSentEvent(event: Newspapers.Events.NewspaperSentEventType) {
    await db
      .update(Schema.newspapers)
      .set({ status: Newspapers.VO.NewspaperStatusEnum.sent, updatedAt: event.createdAt })
      .where(
        and(
          eq(Schema.newspapers.id, event.payload.newspaperId),
          eq(Schema.newspapers.userId, event.payload.userId),
        ),
      );

    await db
      .update(Schema.newspaperArticles)
      .set({ inclusion: Newspapers.VO.NewspaperArticleInclusionOptions.included })
      .where(
        and(
          eq(Schema.newspaperArticles.newspaperId, event.payload.newspaperId),
          inArray(Schema.newspaperArticles.articleId, event.payload.articleIds),
        ),
      );

    await db
      .update(Schema.newspaperArticles)
      .set({ inclusion: Newspapers.VO.NewspaperArticleInclusionOptions.skipped })
      .where(
        and(
          eq(Schema.newspaperArticles.newspaperId, event.payload.newspaperId),
          notInArray(Schema.newspaperArticles.articleId, event.payload.articleIds),
        ),
      );

    await db
      .update(Schema.articles)
      .set({ reservedBy: null, reservedAt: null })
      .where(eq(Schema.articles.reservedBy, event.payload.newspaperId));
  }

  async onNewspaperFailedEvent(event: Newspapers.Events.NewspaperFailedEventType) {
    await db
      .update(Schema.newspapers)
      .set({
        status: Newspapers.VO.NewspaperStatusEnum.failed,
        reason: event.payload.reason,
        updatedAt: event.createdAt,
      })
      .where(
        and(
          eq(Schema.newspapers.id, event.payload.newspaperId),
          eq(Schema.newspapers.userId, event.payload.userId),
        ),
      );

    await db
      .update(Schema.articles)
      .set({ reservedBy: null, reservedAt: null })
      .where(eq(Schema.articles.reservedBy, event.payload.newspaperId));
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db
      .delete(Schema.newspaperArticles)
      .where(
        inArray(
          Schema.newspaperArticles.newspaperId,
          db
            .select({ id: Schema.newspapers.id })
            .from(Schema.newspapers)
            .where(eq(Schema.newspapers.userId, event.payload.userId)),
        ),
      );

    await db.delete(Schema.newspapers).where(eq(Schema.newspapers.userId, event.payload.userId));
  }
}
