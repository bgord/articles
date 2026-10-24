import * as bg from "@bgord/bun";
import type * as Preferences from "+preferences";
import { UnreadReminderSetEvent } from "../events/UNREAD_REMINDER_SET_EVENT";
import { UnreadReminderHasChanged } from "../invariants/unread-reminder-has-changed";
import { PreferencesStream } from "../value-objects/preferences-stream";

type Dependencies = {
  EventStore: bg.EventStorePort<Preferences.Events.UnreadReminderSetEventType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  GetUnreadReminderQuery: Preferences.Queries.GetUnreadReminder;
};

export const handleUnreadReminderSetCommand =
  (deps: Dependencies) => async (command: Preferences.Commands.UnreadReminderSetCommandType) => {
    const current = await deps.GetUnreadReminderQuery.execute(command.payload.userId);

    if (!UnreadReminderHasChanged.passes({ current, candidate: command.payload.unreadReminder })) return;

    const event = bg.event(
      UnreadReminderSetEvent,
      PreferencesStream.of(command.payload.userId),
      { userId: command.payload.userId, unreadReminder: command.payload.unreadReminder },
      deps,
    );

    await deps.EventStore.save([event]);
  };
