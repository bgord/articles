import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";

export const UnreadReminderStream = {
  of: (userId: Auth.VO.UserIdType, dayIsoId: tools.DayIsoIdType) =>
    v.parse(bg.EventStream, `unread_reminder_${userId}_${dayIsoId}`),
};
