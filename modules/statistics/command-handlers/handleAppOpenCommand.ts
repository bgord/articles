import * as bg from "@bgord/bun";
import type * as Statistics from "+statistics";
import { AppOpenedEvent } from "../events/APP_OPENED_EVENT";
import { AppOpenStream } from "../value-objects/app-open-stream";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Statistics.Events.AppOpenedEventType>;
};

export const handleAppOpenCommand =
  (deps: Dependencies) => async (command: Statistics.Commands.AppOpenCommandType) => {
    const event = bg.event(
      AppOpenedEvent,
      AppOpenStream.of(command.payload.userId),
      { userId: command.payload.userId },
      deps,
    );

    await deps.EventStore.save([event]);
  };
