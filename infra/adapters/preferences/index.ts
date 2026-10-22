import { GetNewspaperDeliveryEmailQuery } from "./get-newspaper-delivery-email.adapter";
import { GetUnreadReminderQuery } from "./get-unread-reminder.adapter";
import { GetWeeklySummaryQuery } from "./get-weekly-summary.adapter";
import { createUserLanguageOHQ } from "./user-language-ohq.adapter";
import { UserLanguageQuery } from "./user-language-query.adapter";

export function createPreferencesAdapters() {
  return {
    UserLanguageQuery,
    UserLanguageOHQ: createUserLanguageOHQ({ UserLanguageQuery }),
    GetWeeklySummaryQuery,
    GetUnreadReminderQuery,
    GetNewspaperDeliveryEmailQuery,
  };
}
