import type * as Auth from "+auth";
import type * as VO from "+preferences/value-objects";

export interface GetUnreadReminder {
  execute(userId: Auth.VO.UserIdType): Promise<VO.UnreadReminderType>;
}
