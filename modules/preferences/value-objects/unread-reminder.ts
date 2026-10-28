import type * as bg from "@bgord/bun";
import * as v from "valibot";
import { UnreadReminderDefault } from "./unread-reminder.validation";
import { UnreadReminderOptions } from "./unread-reminder-options";

export const UnreadReminderError = { invalid: "unread.reminder.invalid" };

export const UnreadReminder = v.enum(UnreadReminderOptions, UnreadReminderError.invalid);
export type UnreadReminderType = v.InferOutput<typeof UnreadReminder>;

export const UnreadReminderPreference = {
  key: "unread_reminder",
  field: "unreadReminder",
  schema: UnreadReminder,
  default: UnreadReminderDefault,
} as const satisfies bg.Preferences.VO.PreferenceDefinitionType;
