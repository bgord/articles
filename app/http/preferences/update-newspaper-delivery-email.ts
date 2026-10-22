import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Preferences from "+preferences";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Preferences.Commands.NewspaperDeliveryEmailSetCommandType>;
};

export const UpdateNewspaperDeliveryEmail =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const body = await context.request.json();

    const userId = context.identity.authenticatedUserId();
    const newspaperDeliveryEmail = v.parse(
      Preferences.VO.NewspaperDeliveryEmail,
      body["newspaperDeliveryEmail"],
    );

    const command = bg.command(
      Preferences.Commands.NewspaperDeliveryEmailSetCommand,
      { payload: { userId, newspaperDeliveryEmail } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
