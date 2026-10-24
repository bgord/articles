import type * as bg from "@bgord/bun";
import * as v from "valibot";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, T0 } from "./shared";

const preferencesStream = Preferences.VO.PreferencesStream.of(userId);

export const newspaperDeliveryEmail = v.parse(Preferences.VO.NewspaperDeliveryEmail, "reader@kindle.com");

export const anotherNewspaperDeliveryEmail = v.parse(
  Preferences.VO.NewspaperDeliveryEmail,
  "reader@pbsync.com",
);

export const GenericUserLanguageSetEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: preferencesStream,
  version: 1,
  commit,
  name: "USER_LANGUAGE_SET_EVENT",
  payload: { userId, language: languages.supported.en },
} satisfies bg.Preferences.Events.UserLanguageSetEventType;

export const GenericUserLanguageSetEventPL = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: preferencesStream,
  version: 1,
  commit,
  name: "USER_LANGUAGE_SET_EVENT",
  payload: { userId, language: languages.supported.pl },
} satisfies bg.Preferences.Events.UserLanguageSetEventType;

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
