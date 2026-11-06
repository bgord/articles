import { createArticlesAdapters } from "+infra/adapters/articles";
import { createAssessmentsAdapters } from "+infra/adapters/assessments";
import { createAuthAdapters } from "+infra/adapters/auth";
import { createNewspapersAdapters } from "+infra/adapters/newspapers";
import { createNotificationsAdapters } from "+infra/adapters/notifications";
import { createPreferencesAdapters } from "+infra/adapters/preferences";
import { createSourcesAdapters } from "+infra/adapters/sources";
import { createStatisticsAdapters } from "+infra/adapters/statistics";
import { createSystemAdapters } from "+infra/adapters/system";
import { createEnvironmentLoader } from "+infra/env";
import { createTools } from "+infra/tools";
import { createJobQueue } from "+infra/tools/job-queue.adapter";
import { createPrerequisites } from "+infra/tools/prerequisites";
import { createShieldAuth } from "+infra/tools/shield-auth.strategy";

export async function bootstrap() {
  const EnvironmentLoader = await createEnvironmentLoader();
  const Env = await EnvironmentLoader.load();

  const System = await createSystemAdapters(Env);
  const Tools = await createTools(Env, System);

  const Auth = createAuthAdapters();
  const Preferences = createPreferencesAdapters();
  const Articles = createArticlesAdapters(Env, { ...System, ...Tools });
  const Statistics = createStatisticsAdapters({
    ...System,
    GetUnreadArticleCountOHQ: Articles.GetUnreadArticleCountQuery,
    GetFavoriteArticleCountOHQ: Articles.GetFavoriteArticleCountQuery,
  });
  const Notifications = createNotificationsAdapters();
  const Sources = createSourcesAdapters(Env, { ...System, ...Tools });
  const Newspapers = createNewspapersAdapters(Env, { ...System, ...Tools });
  const Assessments = createAssessmentsAdapters(Env, System);

  const { JobQueue, NewspaperJobQueue, JobDispatcher, JobQueueStatsProvider, JobPruner } =
    await createJobQueue(Env, {
      ...System,
      ...Tools,
      GetWeeklySummaryStatusQuery: Notifications.GetWeeklySummaryStatusQuery,
      WeeklySummaryOHQ: Preferences.WeeklySummaryOHQ,
      UnreadReminderOHQ: Preferences.UnreadReminderOHQ,
      UserContactOHQ: Auth.UserContactOHQ,
      UserLanguageOHQ: Preferences.UserLanguageOHQ,
      GetWeekStatisticsOHQ: Statistics.GetWeekStatisticsQuery,
      GetUnreadArticleCountOHQ: Articles.GetUnreadArticleCountQuery,
      ArticleResurfacingOHQ: Preferences.ArticleResurfacingOHQ,
      ListArticleResurfaceCandidatesQuery: Articles.ListArticleResurfaceCandidatesQuery,
      ArticleResurfaceSelection: Articles.ArticleResurfaceSelection,
      FeedReader: Sources.FeedReader,
      GetActiveSourceQuery: Sources.GetActiveSourceQuery,
      SourceCrawlFailures: Sources.SourceCrawlFailures,
      SourceCrawlRejections: Sources.SourceCrawlRejections,
      SourceFeedTitles: Sources.SourceFeedTitles,
      FeedLinkDiscoverer: Sources.FeedLinkDiscoverer,
      SourceFeedProbes: Sources.SourceFeedProbes,
      SourceIconLinkDiscoverer: Sources.SourceIconLinkDiscoverer,
      SourceIconReader: Sources.SourceIconReader,
      SourceIcons: Sources.SourceIcons,
      ArticleContentReader: Newspapers.ArticleContentReader,
      GetNewspaperArticlesQuery: Newspapers.GetNewspaperArticlesQuery,
      NewspaperRepository: Newspapers.NewspaperRepository,
      NewspaperDeliveryEmailOHQ: Preferences.NewspaperDeliveryEmailOHQ,
      GetArticleContentOHQ: Articles.GetArticleContentQuery,
      InterestModel: Assessments.InterestModel,
      ArticleInterestRepository: Assessments.ArticleInterestRepository,
      ListInterestTrainingArticlesQuery: Assessments.ListInterestTrainingArticlesQuery,
      ClickbaitAssessor: Assessments.ClickbaitAssessor,
      ArticleClickbaitRepository: Assessments.ArticleClickbaitRepository,
    });

  return {
    Env,
    Adapters: {
      Auth,
      Preferences,
      System,
      Articles,
      Statistics,
      Notifications,
      Sources,
      Newspapers,
      Assessments,
    },
    Tools: {
      ...Tools,
      Prerequisites: createPrerequisites(Env, { ...System, ...Tools, JobQueueStatsProvider }),
      Auth: createShieldAuth(Env, { ...System, ...Tools, JobDispatcher }),
      JobQueue,
      NewspaperJobQueue,
      JobDispatcher,
      JobQueueStatsProvider,
      JobPruner,
    },
  };
}

export type BootstrapType = Awaited<ReturnType<typeof bootstrap>>;
