import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Statistics from "+statistics";

export const statisticsFirstDay = v.parse(tools.DayIsoId, "2024-12-02");

export const statistics = {
  added: tools.Int.nonNegative(310),
  opened: tools.Int.nonNegative(40),
  read: tools.Int.nonNegative(35),
  dismissed: tools.Int.nonNegative(250),
  delivered: tools.Int.nonNegative(5),
  unread: tools.Int.nonNegative(20),
  favorites: tools.Int.nonNegative(3),
  addedPerDay: tools.Int.nonNegative(10),
} satisfies Statistics.Queries.StatisticsGetResponse;

export const statisticsEmpty = {
  added: tools.Int.nonNegative(0),
  opened: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(0),
  dismissed: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
  unread: tools.Int.nonNegative(0),
  favorites: tools.Int.nonNegative(0),
  addedPerDay: null,
} satisfies Statistics.Queries.StatisticsGetResponse;
