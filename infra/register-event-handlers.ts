import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import { languages } from "+languages";
import * as Newspapers from "+newspapers";
import * as Notifications from "+notifications";
import * as Sources from "+sources";
import type { BootstrapType } from "+infra/bootstrap";
import type { EnvironmentResultType } from "+infra/env";
import { registerProjectors } from "+infra/register-projectors";

export function registerEventHandlers(_Env: EnvironmentResultType, { Adapters, Tools }: BootstrapType) {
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
  new Assessments.Policies.ArticleInterestPredictionScheduler(deps);
  new Assessments.Policies.ArticleClickbaitAssessmentScheduler(deps);
  new Assessments.Policies.InterestModelTrainingScheduler({
    ...deps,
    UserDirectoryOHQ: Adapters.Auth.UserDirectoryOHQ,
  });
}
