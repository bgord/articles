import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Events from "+sources/events";
import * as Invariants from "+sources/invariants";
import * as VO from "+sources/value-objects";

export type SourceEventType = Events.SourceAddedEventType | Events.SourceRemovedEventType;

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
};

export class Source {
  // Stryker disable all
  static readonly registry = new bg.EventValidatorRegistryAdapter<SourceEventType>({
    [Events.SOURCE_ADDED_EVENT]: Events.SourceAddedEvent,
    [Events.SOURCE_REMOVED_EVENT]: Events.SourceRemovedEvent,
  });
  // Stryker restore all

  readonly id: VO.SourceIdType;
  revision: tools.Revision = new tools.Revision(tools.Revision.INITIAL);
  private status = VO.SourceStatusEnum.initial;
  private userId?: Auth.VO.UserIdType;

  private readonly pending: Array<SourceEventType> = [];

  private constructor(
    id: VO.SourceIdType,
    readonly deps: Dependencies,
  ) {
    this.id = id;
  }

  static build(id: VO.SourceIdType, events: ReadonlyArray<SourceEventType>, deps: Dependencies): Source {
    const source = new Source(id, deps);

    events.forEach((event) => source.apply(event));

    Invariants.SourceExists.enforce({ status: source.status });

    return source;
  }

  static add(
    sourceId: VO.SourceIdType,
    url: VO.SourceUrlValueType,
    userId: Auth.VO.UserIdType,
    deps: Dependencies,
  ): Source {
    const source = new Source(sourceId, deps);

    const SourceAddedEvent = bg.event(
      Events.SourceAddedEvent,
      Source.getStream(sourceId),
      { sourceId, url, userId },
      deps,
    );

    source.record(SourceAddedEvent);

    return source;
  }

  remove(requesterId: Auth.VO.UserIdType) {
    Invariants.SourceBelongsToUser.enforce({ userId: this.userId, requesterId });
    Invariants.SourceIsActive.enforce({ status: this.status });

    const event = bg.event(
      Events.SourceRemovedEvent,
      Source.getStream(this.id),
      { sourceId: this.id, requesterId },
      this.deps,
    );

    this.record(event);
  }

  pullEvents(): ReadonlyArray<SourceEventType> {
    const events = [...this.pending];

    this.pending.length = 0;

    return events;
  }

  private record(event: SourceEventType): void {
    this.apply(event);
    this.pending.push(event);
  }

  private apply(event: SourceEventType): void {
    this.revision = new tools.Revision(event.revision ?? this.revision.next().value);

    switch (event.name) {
      case Events.SOURCE_ADDED_EVENT: {
        this.status = VO.SourceStatusEnum.active;
        this.userId = event.payload.userId;
        break;
      }

      case Events.SOURCE_REMOVED_EVENT: {
        this.status = VO.SourceStatusEnum.removed;
        break;
      }
    }
  }

  static getStream(id: VO.SourceIdType): bg.EventStreamType {
    return v.parse(bg.EventStream, `source_${id}`);
  }
}
