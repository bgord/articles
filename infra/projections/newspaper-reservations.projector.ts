import type * as bg from "@bgord/bun";
import { eq, inArray } from "drizzle-orm";
import * as Newspapers from "+newspapers";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<
    | Newspapers.Events.NewspaperScheduledEventType
    | Newspapers.Events.NewspaperSentEventType
    | Newspapers.Events.NewspaperFailedEventType
  >;
  EventHandler: bg.EventHandlerStrategy;
};

export class NewspaperReservationsProjector {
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
  }

  async onNewspaperScheduledEvent(event: Newspapers.Events.NewspaperScheduledEventType) {
    await db
      .update(Schema.articles)
      .set({ reservedBy: event.payload.newspaperId, reservedAt: event.createdAt })
      .where(inArray(Schema.articles.id, event.payload.articleIds));
  }

  async onNewspaperSentEvent(event: Newspapers.Events.NewspaperSentEventType) {
    await db
      .update(Schema.articles)
      .set({ reservedBy: null, reservedAt: null })
      .where(eq(Schema.articles.reservedBy, event.payload.newspaperId));
  }

  async onNewspaperFailedEvent(event: Newspapers.Events.NewspaperFailedEventType) {
    await db
      .update(Schema.articles)
      .set({ reservedBy: null, reservedAt: null })
      .where(eq(Schema.articles.reservedBy, event.payload.newspaperId));
  }
}
