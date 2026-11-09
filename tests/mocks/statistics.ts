import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Statistics from "+statistics";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, T0 } from "./shared";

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
  visits: { today: tools.Int.nonNegative(4), perDay: tools.Int.nonNegative(3) },
} satisfies Statistics.Queries.Statistics;

export const statisticsEmpty = {
  added: tools.Int.nonNegative(0),
  opened: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(0),
  dismissed: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
  unread: tools.Int.nonNegative(0),
  favorites: tools.Int.nonNegative(0),
  addedPerDay: null,
  visits: { today: tools.Int.nonNegative(0), perDay: null },
} satisfies Statistics.Queries.Statistics;

const appOpenStream = v.parse(bg.EventStream, `app_open_${userId}`);

export const GenericAppOpenedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: appOpenStream,
  version: 1,
  commit,
  name: "APP_OPENED_EVENT",
  payload: { userId },
} satisfies Statistics.Events.AppOpenedEventType;
