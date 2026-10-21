import type * as bg from "@bgord/bun";
import type * as Statistics from "+statistics";

type Dependencies = { GetStatisticsQuery: Statistics.Queries.GetStatistics };

export const StatisticsGet =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const statistics = await deps.GetStatisticsQuery.execute(userId);

    return Response.json(statistics);
  };
