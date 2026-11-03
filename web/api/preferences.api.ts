import * as bg from "@bgord/ui";
import type { ArticleResurfacingType } from "../../modules/preferences/value-objects/article-resurfacing";
import { ArticleResurfacingDefault } from "../../modules/preferences/value-objects/article-resurfacing.validation";
import type { NewspaperDeliveryEmailType } from "../../modules/preferences/value-objects/newspaper-delivery-email";
import type { UnreadReminderType } from "../../modules/preferences/value-objects/unread-reminder";
import { UnreadReminderDefault } from "../../modules/preferences/value-objects/unread-reminder.validation";
import type { WeeklySummaryType } from "../../modules/preferences/value-objects/weekly-summary";
import { WeeklySummaryDefault } from "../../modules/preferences/value-objects/weekly-summary.validation";

type WeeklySummaryResponse = { weeklySummary: WeeklySummaryType };
type UnreadReminderResponse = { unreadReminder: UnreadReminderType };
type ArticleResurfacingResponse = { articleResurfacing: ArticleResurfacingType };
type NewspaperDeliveryEmailResponse = { newspaperDeliveryEmail: NewspaperDeliveryEmailType | null };

export class Preferences {
  static async getWeeklySummary(request: Request | null): Promise<WeeklySummaryResponse> {
    return bg.ApiClient.json<WeeklySummaryResponse>("/api/preferences/weekly-summary/get", request, {
      weeklySummary: WeeklySummaryDefault,
    });
  }

  static async getUnreadReminder(request: Request | null): Promise<UnreadReminderResponse> {
    return bg.ApiClient.json<UnreadReminderResponse>("/api/preferences/unread-reminder/get", request, {
      unreadReminder: UnreadReminderDefault,
    });
  }

  static async getArticleResurfacing(request: Request | null): Promise<ArticleResurfacingResponse> {
    return bg.ApiClient.json<ArticleResurfacingResponse>(
      "/api/preferences/article-resurfacing/get",
      request,
      {
        articleResurfacing: ArticleResurfacingDefault,
      },
    );
  }

  static async getNewspaperDeliveryEmail(request: Request | null): Promise<NewspaperDeliveryEmailResponse> {
    return bg.ApiClient.json<NewspaperDeliveryEmailResponse>(
      "/api/preferences/newspaper-delivery-email/get",
      request,
      { newspaperDeliveryEmail: null },
    );
  }
}
