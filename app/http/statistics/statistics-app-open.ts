import * as bg from "@bgord/bun";
import * as Statistics from "+statistics";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Statistics.Commands.AppOpenCommandType>;
};

export const StatisticsAppOpen =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const command = bg.command(Statistics.Commands.AppOpenCommand, { payload: { userId } }, deps);

    await deps.CommandBus.emit(command);

    return new Response();
  };
