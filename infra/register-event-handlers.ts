import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import { languages } from "+languages";
import * as Newspapers from "+newspapers";
import * as Notifications from "+notifications";
import * as Sources from "+sources";
import type { BootstrapType } from "+infra/bootstrap";
import * as Emails from "+infra/emails";
import type { EnvironmentResultType } from "+infra/env";
import { registerProjectors } from "+infra/register-projectors";

export function registerEventHandlers(Env: EnvironmentResultType, { Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Projections
  registerProjectors({ Adapters, Tools });

  // Policies
  new bg.Preferences.Policies.SetDefaultUserLanguage(languages.fallback, deps);
  new bg.Auth.Policies.EventStreamEraser(deps);
  new Notifications.Policies.WeeklySummaryScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
  new Notifications.Policies.UnreadReminderScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
  new Articles.Policies.ArticleResurfaceScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
  new Sources.Policies.SourceCrawlScheduler({
    ...deps,
    ListActiveSourceIdsQuery: Adapters.Sources.ListActiveSourceIdsQuery,
  });
  new Sources.Policies.SourceFeedProbeScheduler({
    ...deps,
    SourceFeedProbes: Adapters.Sources.SourceFeedProbes,
  });
  new Sources.Policies.SourceIconCheckScheduler({
    ...deps,
    ListSourceIdsDueIconCheckQuery: Adapters.Sources.ListSourceIdsDueIconCheckQuery,
  });
  new Newspapers.Policies.NewspaperArticleDeliverer(deps);
  new Notifications.Policies.NewspaperFailureNotifier(
    { EMAIL_FROM: Env.EMAIL_FROM, BETTER_AUTH_URL: Env.BETTER_AUTH_URL },
    {
      ...deps,
      UserContactOHQ: Adapters.Auth.UserContactOHQ,
      UserLanguageOHQ: Adapters.Preferences.UserLanguageOHQ,
      NewspaperFailureEmailRenderer: {
        render: (content) => Emails.renderEmail(Emails.CallToActionEmail, content),
      },
    },
  );
  new Assessments.Policies.ArticleInterestPredictionScheduler(deps);
  new Assessments.Policies.ArticleClickbaitAssessmentScheduler(deps);
  new Assessments.Policies.InterestModelTrainingScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
}
