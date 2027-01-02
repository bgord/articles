import type * as Statistics from "+statistics";
import { endpoint, respond } from "../endpoint";

type Dependencies = { GetStatisticsQuery: Statistics.Queries.GetStatistics };

export const StatisticsGet = (deps: Dependencies) =>
  endpoint({}, async ({ identity }) => {
    const userId = identity.authenticatedUserId();

    const statistics = await deps.GetStatisticsQuery.execute(userId);

    return respond(statistics);
  });
