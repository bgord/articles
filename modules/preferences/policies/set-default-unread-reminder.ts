import * as bg from "@bgord/bun";
import * as Auth from "+auth";
import {
  UnreadReminderSetCommand,
  type UnreadReminderSetCommandType,
} from "../commands/UNREAD_REMINDER_SET_COMMAND";
import { UnreadReminderDefault } from "../value-objects/unread-reminder";

type Dependencies = {
  EventBus: bg.EventBusPort<Auth.Events.AccountCreatedEventType>;
  EventHandler: bg.EventHandlerStrategy;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<UnreadReminderSetCommandType>;
};

export class SetDefaultUnreadReminder {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    this.deps.EventBus.on(
      Auth.Events.ACCOUNT_CREATED_EVENT,
      this.deps.EventHandler.handle(this.onAccountCreatedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onAccountCreatedEvent(event: Auth.Events.AccountCreatedEventType) {
    const command = bg.command(
      UnreadReminderSetCommand,
      { payload: { userId: event.payload.userId, unreadReminder: UnreadReminderDefault } },
      this.deps,
    );

    await this.deps.CommandBus.emit(command);
  }
}
