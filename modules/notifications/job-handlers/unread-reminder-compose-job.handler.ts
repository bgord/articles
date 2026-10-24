import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as Notifications from "+notifications";
import * as Preferences from "+preferences";
import type { SupportedLanguages } from "+supported-languages";
import { UnreadReminderSentEvent } from "../events/UNREAD_REMINDER_SENT_EVENT";
import { UnreadReminderThreshold } from "../invariants/unread-reminder-threshold";
import { UnreadReminderStream } from "../value-objects/unread-reminder-stream";

type LanguagesType = (typeof SupportedLanguages)[number];

type Config = { EMAIL_FROM: tools.EmailType; BETTER_AUTH_URL: tools.UrlWithoutSlashType };

type Dependencies = {
  EventStore: bg.EventStorePort<Notifications.Events.UnreadReminderSentEventType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  JobDispatcher: bg.JobDispatcherPort<bg.System.Jobs.SendEmailJobType>;
  TranslationsProvider: bg.TranslationsProviderPort;
  UnreadReminderOHQ: Preferences.OHQ.UnreadReminderOHQ;
  UserContactOHQ: Auth.OHQ.UserContactOHQ;
  UserLanguageOHQ: bg.Preferences.OHQ.UserLanguagePort<LanguagesType>;
  GetUnreadArticleCountOHQ: Articles.OHQ.GetUnreadArticleCountOHQ;
  UnreadReminderEmailRenderer: Notifications.Services.UnreadReminderEmailRenderer;
};

export const UnreadReminderComposeJobHandler =
  (config: Config, deps: Dependencies) =>
  async (job: Notifications.Jobs.UnreadReminderComposeJobType): Promise<void> => {
    const preference = await deps.UnreadReminderOHQ.execute(job.payload.userId);
    if (preference === Preferences.VO.UnreadReminderOptions.off) return;

    const contact = await deps.UserContactOHQ.getPrimary(job.payload.userId);
    if (!contact?.address) return;

    const count = await deps.GetUnreadArticleCountOHQ.execute(job.payload.userId);
    if (!UnreadReminderThreshold.passes({ count })) return;

    const language = await deps.UserLanguageOHQ.get(job.payload.userId);
    const translations = await deps.TranslationsProvider.getTranslationsFor(language);
    const t = bg.TranslatorService.use(translations);

    const html = await deps.UnreadReminderEmailRenderer.render({
      intro: t("notifications.unread_reminder.intro", { count }),
      cta: t("notifications.unread_reminder.cta"),
      url: config.BETTER_AUTH_URL,
      note: t("notifications.unread_reminder.note"),
    });

    const email = bg.job(
      bg.System.Jobs.SendEmailJobSchema,
      {
        from: config.EMAIL_FROM,
        to: contact.address,
        subject: v.parse(bg.MailerSubject, t("notifications.unread_reminder.subject", { count })),
        html,
      },
      deps,
    );

    const stream = UnreadReminderStream.of(job.payload.userId, job.payload.dayIsoId);

    await deps.EventStore.save([bg.event(UnreadReminderSentEvent, stream, { ...job.payload, count }, deps)]);
    await deps.JobDispatcher.enqueue(email);
  };
