import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Preferences from "+preferences";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Preferences.Commands.UnreadReminderSetCommandType>;
};

export const UpdateUnreadReminder =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const unreadReminder = v.parse(Preferences.VO.UnreadReminder, body["unreadReminder"]);

    const command = bg.command(
      Preferences.Commands.UnreadReminderSetCommand,
      { payload: { userId, unreadReminder } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
