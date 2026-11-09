import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";

export class UnreadReminderNotificationComposer {
  constructor(
    private readonly BETTER_AUTH_URL: tools.UrlWithoutSlashType,
    private readonly t: ReturnType<typeof bg.TranslatorService.use>,
  ) {}

  compose(count: tools.IntegerNonNegativeType): Auth.Services.CallToActionNotification {
    return {
      subject: v.parse(bg.MailerSubject, this.t("notifications.unread_reminder.subject", { count })),
      content: {
        intro: this.t("notifications.unread_reminder.intro", { count }),
        cta: this.t("notifications.unread_reminder.cta"),
        url: this.BETTER_AUTH_URL,
        note: this.t("notifications.unread_reminder.note"),
      },
    };
  }
}
