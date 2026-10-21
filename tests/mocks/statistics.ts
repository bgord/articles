import * as tools from "@bgord/tools";
import type * as Statistics from "+statistics";

export const statistics = {
  added: tools.Int.nonNegative(62501),
  opened: tools.Int.nonNegative(6328),
  read: tools.Int.nonNegative(6246),
  dismissed: tools.Int.nonNegative(56026),
  delivered: tools.Int.nonNegative(127),
  unread: tools.Int.nonNegative(102),
  addedPerDay: tools.Int.nonNegative(45),
} satisfies Statistics.Queries.StatisticsGetResponse;

export const statisticsEmpty = {
  added: tools.Int.nonNegative(0),
  opened: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(0),
  dismissed: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
  unread: tools.Int.nonNegative(0),
  addedPerDay: null,
} satisfies Statistics.Queries.StatisticsGetResponse;
