// cspell:disable
import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import * as Notifications from "+notifications";
import type * as Statistics from "+statistics";
import { email, userId } from "./auth";
import {
  commit,
  correlationId,
  expectAnyId,
  hourHasPassedTimestamp,
  passageOfTimeStream,
  revision,
  T0,
} from "./shared";

const mondaySixAM = tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-06T06:00:00Z"));
export const previousWeekIsoId = tools.Week.fromTimestamp(mondaySixAM).previous().toIsoId();

export const GenericHourHasPassedEventMondaySixAM = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: passageOfTimeStream,
  version: 1,
  commit,
  name: "HOUR_HAS_PASSED_EVENT",
  payload: { timestamp: mondaySixAM.ms },
} satisfies bg.System.Events.HourHasPassedEventType;

const sevenAM = tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-06T07:00:00Z"));
export const unreadReminderDayIsoId = tools.Day.fromTimestamp(sevenAM).toIsoId();

export const GenericHourHasPassedEventSevenAM = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: passageOfTimeStream,
  version: 1,
  commit,
  name: "HOUR_HAS_PASSED_EVENT",
  payload: { timestamp: sevenAM.ms },
} satisfies bg.System.Events.HourHasPassedEventType;

export const GenericUnreadReminderComposeJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "UNREAD_REMINDER_COMPOSE_JOB",
  revision: revision.value,
  payload: { userId, dayIsoId: unreadReminderDayIsoId },
} satisfies Notifications.Jobs.UnreadReminderComposeJobType;

export const unreadArticleCount = tools.Int.nonNegative(10);
export const unreadArticleCountBelowThreshold = tools.Int.nonNegative(9);

export const GenericUnreadReminderSentEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: Notifications.VO.UnreadReminderStream.of(userId, unreadReminderDayIsoId),
  version: 1,
  commit,
  name: "UNREAD_REMINDER_SENT_EVENT",
  payload: { userId, dayIsoId: unreadReminderDayIsoId, count: unreadArticleCount },
} satisfies Notifications.Events.UnreadReminderSentEventType;

export const unreadReminderNotificationContent: Auth.Services.CallToActionNotificationContent = {
  intro: "You have 10 unread articles waiting in raok.",
  cta: "Open raok",
  url: "http://localhost:3000",
  note: "You get this in the morning when 10 or more articles are unread. Turn it off in your profile.",
};

export const GenericWeeklySummaryComposeJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "WEEKLY_SUMMARY_COMPOSE_JOB",
  revision: revision.value,
  payload: { userId, weekIsoId: previousWeekIsoId },
} satisfies Notifications.Jobs.WeeklySummaryComposeJobType;

export const week = tools.Week.fromIsoId(previousWeekIsoId);

const weeklySummaryStream = Notifications.VO.WeeklySummaryStream.of(userId, previousWeekIsoId);

export const GenericWeeklySummarySentEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: weeklySummaryStream,
  version: 1,
  commit,
  name: "WEEKLY_SUMMARY_SENT_EVENT",
  payload: { userId, weekIsoId: previousWeekIsoId },
} satisfies Notifications.Events.WeeklySummarySentEventType;

export const GenericWeeklySummarySkippedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: weeklySummaryStream,
  version: 1,
  commit,
  name: "WEEKLY_SUMMARY_SKIPPED_EVENT",
  payload: { userId, weekIsoId: previousWeekIsoId },
} satisfies Notifications.Events.WeeklySummarySkippedEventType;

export const emailContact: Auth.OHQ.EmailContact = { type: "email", address: email };

export const weekStatistics = {
  added: tools.Int.nonNegative(1200),
  opened: tools.Int.nonNegative(7),
  read: tools.Int.nonNegative(6),
  dismissed: tools.Int.nonNegative(50),
  delivered: tools.Int.nonNegative(0),
} satisfies Statistics.Queries.WeekStatistics;

export const weekStatisticsSmall = {
  added: tools.Int.nonNegative(70),
  opened: tools.Int.nonNegative(7),
  read: tools.Int.nonNegative(6),
  dismissed: tools.Int.nonNegative(50),
  delivered: tools.Int.nonNegative(0),
} satisfies Statistics.Queries.WeekStatistics;

export const weekStatisticsEmpty = {
  added: tools.Int.nonNegative(0),
  opened: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(0),
  dismissed: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
} satisfies Statistics.Queries.WeekStatistics;

export const weeklySummaryNotificationContent: Notifications.Services.WeeklySummaryNotificationContent = {
  title: "30 Dec – 5 Jan",
  totals: [
    { value: "1,200", label: "added" },
    { value: "7", label: "opened" },
    { value: "6", label: "read" },
    { value: "50", label: "dismissed" },
    { value: "0", label: "delivered" },
  ],
  footer: {
    before: "You get this every Monday. Turn it off in your ",
    link: "profile",
    after: ".",
    url: "http://localhost:3000/profile",
  },
  signature: "— raok",
};

export const GenericHourHasPassedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: passageOfTimeStream,
  version: 1,
  commit,
  name: "HOUR_HAS_PASSED_EVENT",
  payload: { timestamp: hourHasPassedTimestamp.ms },
} satisfies bg.System.Events.HourHasPassedEventType;
