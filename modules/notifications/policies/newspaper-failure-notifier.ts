import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import type * as Notifications from "+notifications";
import type { SupportedLanguage } from "+supported-languages";
import { NewspaperFailureNotificationComposer } from "../services/newspaper-failure-notification-composer";

type Config = { EMAIL_FROM: tools.EmailType; BETTER_AUTH_URL: tools.UrlWithoutSlashType };

type Dependencies = {
  EventBus: bg.EventBusPort<Newspapers.Events.NewspaperFailedEventType>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<bg.System.Jobs.SendEmailJobType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  TranslationsProvider: bg.TranslationsProviderPort;
  UserContactOHQ: Auth.OHQ.UserContactOHQ;
  UserLanguageOHQ: bg.Preferences.OHQ.UserLanguagePort<SupportedLanguage>;
  NewspaperFailureEmailRenderer: Notifications.Services.NewspaperFailureEmailRenderer;
};

export class NewspaperFailureNotifier {
  // Stryker disable all
  constructor(
    private readonly config: Config,
    private readonly deps: Dependencies,
  ) {
    deps.EventBus.on(
      Newspapers.Events.NEWSPAPER_FAILED_EVENT,
      deps.EventHandler.handle(this.onNewspaperFailedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onNewspaperFailedEvent(event: Newspapers.Events.NewspaperFailedEventType) {
    const contact = await this.deps.UserContactOHQ.getPrimary(event.payload.userId);
    if (!contact?.address) return;

    const language = await this.deps.UserLanguageOHQ.get(event.payload.userId);
    const translations = await this.deps.TranslationsProvider.getTranslationsFor(language);
    const t = bg.TranslatorService.use(translations, language);

    const notification = new NewspaperFailureNotificationComposer(this.config.BETTER_AUTH_URL, t).compose(
      event.payload.reason,
    );

    const html = await this.deps.NewspaperFailureEmailRenderer.render(notification.content);

    const email = bg.job(
      bg.System.Jobs.SendEmailJobSchema,
      { from: this.config.EMAIL_FROM, to: contact.address, subject: notification.subject, html },
      this.deps,
    );

    await this.deps.JobDispatcher.enqueue(email);
  }
}
