import * as bg from "@bgord/bun";
import * as Statistics from "+statistics";
import { acknowledge, endpoint } from "../endpoint";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Statistics.Commands.AppOpenCommandType>;
};

export const StatisticsAppOpen = (deps: Dependencies) =>
  endpoint({}, async ({ identity }) => {
    const userId = identity.authenticatedUserId();

    const command = bg.command(Statistics.Commands.AppOpenCommand, { payload: { userId } }, deps);

    await deps.CommandBus.emit(command);

    return acknowledge();
  });
