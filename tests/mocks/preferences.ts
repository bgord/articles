import * as v from "valibot";
import * as Preferences from "+preferences";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, T0 } from "./shared";

const preferencesStream = Preferences.VO.PreferencesStream.of(userId);

export const newspaperDeliveryEmail = v.parse(Preferences.VO.NewspaperDeliveryEmail, "reader@kindle.com");

export const anotherNewspaperDeliveryEmail = v.parse(
  Preferences.VO.NewspaperDeliveryEmail,
  "reader@pbsync.com",
);

export const GenericWeeklySummarySetOnEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: preferencesStream,
  version: 1,
  commit,
  name: "WEEKLY_SUMMARY_SET_EVENT",
  payload: { userId, weeklySummary: Preferences.VO.WeeklySummaryOptions.on },
} satisfies Preferences.Events.WeeklySummarySetEventType;

export const GenericWeeklySummarySetOffEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: preferencesStream,
  version: 1,
  commit,
  name: "WEEKLY_SUMMARY_SET_EVENT",
  payload: { userId, weeklySummary: Preferences.VO.WeeklySummaryOptions.off },
} satisfies Preferences.Events.WeeklySummarySetEventType;

export const GenericUnreadReminderSetOnEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: preferencesStream,
  version: 1,
  commit,
  name: "UNREAD_REMINDER_SET_EVENT",
  payload: { userId, unreadReminder: Preferences.VO.UnreadReminderOptions.on },
} satisfies Preferences.Events.UnreadReminderSetEventType;

export const GenericUnreadReminderSetOffEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: preferencesStream,
  version: 1,
  commit,
  name: "UNREAD_REMINDER_SET_EVENT",
  payload: { userId, unreadReminder: Preferences.VO.UnreadReminderOptions.off },
} satisfies Preferences.Events.UnreadReminderSetEventType;

export const GenericNewspaperDeliveryEmailSetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: preferencesStream,
  version: 1,
  commit,
  name: "NEWSPAPER_DELIVERY_EMAIL_SET_EVENT",
  payload: { userId, newspaperDeliveryEmail },
} satisfies Preferences.Events.NewspaperDeliveryEmailSetEventType;
