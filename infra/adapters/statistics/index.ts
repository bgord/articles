import type * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import { createGetStatisticsQuery } from "./get-statistics.adapter";
import { GetWeekStatisticsQuery } from "./get-week-statistics.adapter";

type Dependencies = {
  Clock: bg.ClockPort;
  GetUnreadArticleCountOHQ: Articles.OHQ.GetUnreadArticleCountOHQ;
  GetFavoriteArticleCountOHQ: Articles.OHQ.GetFavoriteArticleCountOHQ;
};

export function createStatisticsAdapters(deps: Dependencies) {
  return { GetStatisticsQuery: createGetStatisticsQuery(deps), GetWeekStatisticsQuery };
}
