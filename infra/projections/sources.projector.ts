import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, eq, inArray } from "drizzle-orm";
import * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = {
  EventBus: bg.EventBusPort<Sources.Aggregates.SourceEventType | Auth.Events.AccountDeletedEventType>;
  EventHandler: bg.EventHandlerStrategy;
};

export class SourcesProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      Sources.Events.SOURCE_ADDED_EVENT,
      deps.EventHandler.handle(this.onSourceAddedEvent.bind(this)),
    );
    deps.EventBus.on(
      Sources.Events.SOURCE_REMOVED_EVENT,
      deps.EventHandler.handle(this.onSourceRemovedEvent.bind(this)),
    );
    deps.EventBus.on(
      Auth.Events.ACCOUNT_DELETED_EVENT,
      deps.EventHandler.handle(this.onAccountDeletedEvent.bind(this)),
    );
  }

  async onSourceAddedEvent(event: Sources.Events.SourceAddedEventType) {
    await db.insert(Schema.sources).values({
      id: event.payload.sourceId,
      url: event.payload.url,
      status: Sources.VO.SourceStatusEnum.active,
      revision: event.revision ?? tools.Revision.INITIAL,
      userId: event.payload.userId,
      createdAt: event.createdAt,
      updatedAt: event.createdAt,
    });
  }

  async onSourceRemovedEvent(event: Sources.Events.SourceRemovedEventType) {
    await db
      .update(Schema.sources)
      .set({
        status: Sources.VO.SourceStatusEnum.removed,
        revision: event.revision,
        updatedAt: event.createdAt,
      })
      .where(
        and(
          eq(Schema.sources.id, event.payload.sourceId),
          eq(Schema.sources.userId, event.payload.requesterId),
        ),
      );

    await db.delete(Schema.sourceIcons).where(eq(Schema.sourceIcons.sourceId, event.payload.sourceId));
    await db
      .delete(Schema.sourceCrawlFailures)
      .where(eq(Schema.sourceCrawlFailures.sourceId, event.payload.sourceId));
  }

  async onAccountDeletedEvent(event: Auth.Events.AccountDeletedEventType) {
    const sourceIds = db
      .select({ id: Schema.sources.id })
      .from(Schema.sources)
      .where(eq(Schema.sources.userId, event.payload.userId));

    await db
      .delete(Schema.sourceCrawlFailures)
      .where(inArray(Schema.sourceCrawlFailures.sourceId, sourceIds));
    await db.delete(Schema.sources).where(eq(Schema.sources.userId, event.payload.userId));
  }
}
