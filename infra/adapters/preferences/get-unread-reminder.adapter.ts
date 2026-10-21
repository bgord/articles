import { and, eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Preferences from "+preferences";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetUnreadReminderQueryDrizzle implements Preferences.Queries.GetUnreadReminder {
  async execute(userId: Auth.VO.UserIdType): Promise<Preferences.VO.UnreadReminderType> {
    const row = await db.query.userPreferences.findFirst({
      where: and(
        eq(Schema.userPreferences.userId, userId),
        eq(Schema.userPreferences.preference, "unread_reminder"),
      ),
      columns: { value: true },
    });

    if (!row) return Preferences.VO.UnreadReminderDefault;
    return v.parse(Preferences.VO.UnreadReminder, row.value);
  }
}

export const GetUnreadReminderQuery = new GetUnreadReminderQueryDrizzle();
