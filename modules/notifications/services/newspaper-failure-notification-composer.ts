import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";

const NewspaperFailureReasonIntros = {
  [Newspapers.VO.NewspaperFailureReasonOptions.missing_delivery_email]:
    "notifications.newspaper_failure.intro.missing_delivery_email",
  [Newspapers.VO.NewspaperFailureReasonOptions.no_readable_articles]:
    "notifications.newspaper_failure.intro.no_readable_articles",
  [Newspapers.VO.NewspaperFailureReasonOptions.outside_reservation_window]:
    "notifications.newspaper_failure.intro.outside_reservation_window",
  [Newspapers.VO.NewspaperFailureReasonOptions.unspecified]:
    "notifications.newspaper_failure.intro.unspecified",
} as const;

export class NewspaperFailureNotificationComposer {
  constructor(
    private readonly BETTER_AUTH_URL: tools.UrlWithoutSlashType,
    private readonly t: ReturnType<typeof bg.TranslatorService.use>,
  ) {}

  compose(reason: Newspapers.VO.NewspaperFailureReasonOptions): Auth.Services.CallToActionNotification {
    return {
      subject: v.parse(bg.MailerSubject, this.t("notifications.newspaper_failure.subject")),
      content: {
        intro: this.t(NewspaperFailureReasonIntros[reason]),
        cta: this.t("notifications.newspaper_failure.cta"),
        url: this.BETTER_AUTH_URL,
        note: this.t("notifications.newspaper_failure.note"),
      },
    };
  }
}
