import type * as bg from "@bgord/bun";
import { createGetStatisticsQuery } from "./get-statistics.adapter";
import { GetWeekStatisticsQuery } from "./get-week-statistics.adapter";

type Dependencies = { Clock: bg.ClockPort };

export function createStatisticsAdapters(deps: Dependencies) {
  return { GetStatisticsQuery: createGetStatisticsQuery(deps), GetWeekStatisticsQuery };
}
