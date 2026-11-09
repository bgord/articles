import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { eq, sql } from "drizzle-orm";
import * as Articles from "+articles";
import * as Auth from "+auth";
import * as Statistics from "+statistics";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    | Articles.Events.ArticleAddedEventType
    | Articles.Events.ArticleOpenedEventType
    | Articles.Events.ArticleReadEventType
    | Articles.Events.ArticleDismissedEventType
    | Articles.Events.ArticleDeliveredEventType
    | Auth.Events.AccountDeletedEventType
    | Statistics.Events.AppOpenedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class StatisticsProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Articles.Events.ARTICLE_OPENED_EVENT,
      deps.EventHandler.handle(this.onArticleOpenedEvent.bind(this)),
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
      Articles.Events.ARTICLE_DELIVERED_EVENT,
      deps.EventHandler.handle(this.onArticleDeliveredEvent.bind(this)),
    );
    deps.EventBus.on(
      Statistics.Events.APP_OPENED_EVENT,
      deps.EventHandler.handle(this.onAppOpenedEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onArticleAddedEvent(event: Articles.Events.ArticleAddedEventType) {
    await db
      .insert(Schema.statisticsDaily)
      .values({
        userId: event.payload.userId,
        day: tools.Day.fromTimestampValue(event.createdAt).toIsoId(),
        added: 1,
      })
      .onConflictDoUpdate({
        target: [Schema.statisticsDaily.userId, Schema.statisticsDaily.day],
        set: { added: sql`${Schema.statisticsDaily.added} + 1` },
      });
  }

  async onArticleOpenedEvent(event: Articles.Events.ArticleOpenedEventType) {
    await db
      .insert(Schema.statisticsDaily)
      .values({
        userId: event.payload.requesterId,
        day: tools.Day.fromTimestampValue(event.createdAt).toIsoId(),
        opened: 1,
      })
      .onConflictDoUpdate({
        target: [Schema.statisticsDaily.userId, Schema.statisticsDaily.day],
        set: { opened: sql`${Schema.statisticsDaily.opened} + 1` },
      });
  }

  async onArticleReadEvent(event: Articles.Events.ArticleReadEventType) {
    await db
      .insert(Schema.statisticsDaily)
      .values({
        userId: event.payload.requesterId,
        day: tools.Day.fromTimestampValue(event.createdAt).toIsoId(),
        read: 1,
      })
      .onConflictDoUpdate({
        target: [Schema.statisticsDaily.userId, Schema.statisticsDaily.day],
        set: { read: sql`${Schema.statisticsDaily.read} + 1` },
      });
  }

  async onArticleDismissedEvent(event: Articles.Events.ArticleDismissedEventType) {
    await db
      .insert(Schema.statisticsDaily)
      .values({
        userId: event.payload.requesterId,
        day: tools.Day.fromTimestampValue(event.createdAt).toIsoId(),
        dismissed: 1,
      })
      .onConflictDoUpdate({
        target: [Schema.statisticsDaily.userId, Schema.statisticsDaily.day],
        set: { dismissed: sql`${Schema.statisticsDaily.dismissed} + 1` },
      });
  }

  async onArticleDeliveredEvent(event: Articles.Events.ArticleDeliveredEventType) {
    await db
      .insert(Schema.statisticsDaily)
      .values({
        userId: event.payload.requesterId,
        day: tools.Day.fromTimestampValue(event.createdAt).toIsoId(),
        delivered: 1,
      })
      .onConflictDoUpdate({
        target: [Schema.statisticsDaily.userId, Schema.statisticsDaily.day],
        set: { delivered: sql`${Schema.statisticsDaily.delivered} + 1` },
      });
  }

  async onAppOpenedEvent(event: Statistics.Events.AppOpenedEventType) {
    await db.transaction(async (tx) => {
      const last = await tx
        .select({ lastAppOpenedAt: Schema.statisticsLastAppOpen.lastAppOpenedAt })
        .from(Schema.statisticsLastAppOpen)
        .where(eq(Schema.statisticsLastAppOpen.userId, event.payload.userId))
        .get();

      const detector = new Statistics.Services.StatisticsVisitDetector(
        last ? tools.Timestamp.fromValueSafe(last.lastAppOpenedAt) : null,
        tools.Timestamp.fromValueSafe(event.createdAt),
      );

      if (detector.startsVisit()) {
        await tx
          .insert(Schema.statisticsDailyVisits)
          .values({
            userId: event.payload.userId,
            day: tools.Day.fromTimestampValue(event.createdAt).toIsoId(),
            visits: 1,
          })
          .onConflictDoUpdate({
            target: [Schema.statisticsDailyVisits.userId, Schema.statisticsDailyVisits.day],
            set: { visits: sql`${Schema.statisticsDailyVisits.visits} + 1` },
          });
      }

      await tx
        .insert(Schema.statisticsLastAppOpen)
        .values({ userId: event.payload.userId, lastAppOpenedAt: detector.nextLastAppOpenedAt().ms })
        .onConflictDoUpdate({
          target: Schema.statisticsLastAppOpen.userId,
          set: { lastAppOpenedAt: detector.nextLastAppOpenedAt().ms },
        });
    });
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    await db.delete(Schema.statisticsDaily).where(eq(Schema.statisticsDaily.userId, event.payload.userId));
    await db
      .delete(Schema.statisticsDailyVisits)
      .where(eq(Schema.statisticsDailyVisits.userId, event.payload.userId));
    await db
      .delete(Schema.statisticsLastAppOpen)
      .where(eq(Schema.statisticsLastAppOpen.userId, event.payload.userId));
  }
}
