import * as v from "valibot";
import { UnreadReminderOptions } from "./unread-reminder-options";

export const UnreadReminderError = { invalid: "unread.reminder.invalid" };

export const UnreadReminder = v.enum(UnreadReminderOptions, UnreadReminderError.invalid);
export type UnreadReminderType = v.InferOutput<typeof UnreadReminder>;

export const UnreadReminderDefault = UnreadReminderOptions.on;
