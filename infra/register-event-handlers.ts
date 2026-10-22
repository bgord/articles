import * as Articles from "+articles";
import * as Assessments from "+assessments";
import { languages } from "+languages";
import * as Notifications from "+notifications";
import * as Preferences from "+preferences";
import * as Sources from "+sources";
import type { BootstrapType } from "+infra/bootstrap";
import type { EnvironmentResultType } from "+infra/env";
import { registerProjectors } from "+infra/register-projectors";

export function registerEventHandlers(_Env: EnvironmentResultType, { Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  // Projections
  registerProjectors({ Adapters, Tools });

  // Policies
  new Preferences.Policies.SetDefaultUserLanguage(languages.fallback, deps);
  new Preferences.Policies.ProfileAvatarEraser(deps);
  new Preferences.Policies.SetDefaultWeeklySummary(deps);
  new Preferences.Policies.SetDefaultUnreadReminder(deps);
  new Notifications.Policies.WeeklySummaryScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
  new Notifications.Policies.UnreadReminderScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
  new Sources.Policies.SourceCrawlScheduler({
    ...deps,
    ListActiveSourceIdsQuery: Adapters.Sources.ListActiveSourceIdsQuery,
  });
  new Articles.Policies.ArticleDeliverer(deps);
  new Assessments.Policies.ArticleInterestPredictionScheduler(deps);
  new Assessments.Policies.InterestModelTrainingScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
}
