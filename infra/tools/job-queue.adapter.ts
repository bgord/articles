import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import * as Notifications from "+notifications";
import type * as Preferences from "+preferences";
import * as Sources from "+sources";
import type * as Statistics from "+statistics";
import type { SupportedLanguage } from "+supported-languages";
import type { InterestModelBagOfWords } from "+infra/adapters/assessments/interest-model-bag-of-words.adapter";
import * as Emails from "+infra/emails";
import type { EnvironmentResultType } from "+infra/env";

type Dependencies = {
  Clock: bg.ClockPort;
  IdProvider: bg.IdProviderPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  Mailer: bg.MailerPort;
  TranslationsProvider: bg.TranslationsProviderPort;
  EventStore: bg.EventStorePort<
    | Notifications.Events.WeeklySummarySentEventType
    | Notifications.Events.WeeklySummarySkippedEventType
    | Notifications.Events.UnreadReminderSentEventType
  >;
  GetWeeklySummaryStatusQuery: Notifications.Queries.GetWeeklySummaryStatus;
  WeeklySummaryOHQ: Preferences.OHQ.WeeklySummaryOHQ;
  UnreadReminderOHQ: Preferences.OHQ.UnreadReminderOHQ;
  UserContactOHQ: Auth.OHQ.UserContactOHQ;
  UserLanguageOHQ: bg.Preferences.OHQ.UserLanguagePort<SupportedLanguage>;
  GetWeekStatisticsOHQ: Statistics.OHQ.GetWeekStatisticsOHQ;
  GetUnreadArticleCountOHQ: Articles.OHQ.GetUnreadArticleCountOHQ;
  ArticleResurfacingOHQ: Preferences.OHQ.ArticleResurfacingOHQ;
  ListArticleResurfaceCandidatesQuery: Articles.Queries.ListArticleResurfaceCandidates;
  ArticleResurfaceSelection: Articles.Services.ArticleResurfaceSelectionStrategy;
  CommandBus: bg.CommandBusPort<
    Articles.Commands.ArticleAddCommandType | Articles.Commands.ArticleRestoreCommandType
  >;
  Logger: bg.LoggerPort;
  FeedReader: Sources.Ports.FeedReaderPort;
  GetActiveSourceQuery: Sources.Queries.GetActiveSource;
  SourceCrawlFailures: Sources.Ports.SourceCrawlFailuresPort;
  SourceCrawlRejections: Sources.Ports.SourceCrawlRejectionsPort;
  SourceFeedTitles: Sources.Ports.SourceFeedTitlesPort;
  FeedLinkDiscoverer: Sources.Ports.FeedLinkDiscovererPort;
  SourceFeedProbes: Sources.Ports.SourceFeedProbesPort;
  SourceIconLinkDiscoverer: Sources.Ports.SourceIconLinkDiscovererPort;
  SourceIconReader: Sources.Ports.SourceIconReaderPort;
  SourceIcons: Sources.Ports.SourceIconsPort;
  ArticleContentReader: Newspapers.Ports.ArticleContentReaderPort;
  GetNewspaperArticlesQuery: Newspapers.Queries.GetNewspaperArticles;
  NewspaperRepository: Newspapers.Ports.NewspaperRepositoryPort;
  NewspaperDeliveryEmailOHQ: Preferences.OHQ.NewspaperDeliveryEmailOHQ;
  GetArticleContentOHQ: Articles.OHQ.GetArticleContentOHQ;
  InterestModel: Assessments.Ports.InterestModelPort<InterestModelBagOfWords>;
  ArticleInterestRepository: Assessments.Ports.ArticleInterestRepositoryPort;
  ListInterestTrainingArticlesQuery: Assessments.Queries.ListInterestTrainingArticles;
  ClickbaitAssessor: Assessments.Ports.ClickbaitAssessorPort;
  ArticleClickbaitRepository: Assessments.Ports.ArticleClickbaitRepositoryPort;
};

type AcceptedJob =
  | bg.System.Jobs.SendEmailJobType
  | Notifications.Jobs.WeeklySummaryComposeJobType
  | Notifications.Jobs.UnreadReminderComposeJobType
  | Articles.Jobs.ArticleResurfaceJobType
  | Sources.Jobs.SourceCrawlJobType
  | Sources.Jobs.SourceFeedProbeJobType
  | Sources.Jobs.SourceIconCheckJobType
  | Newspapers.Jobs.NewspaperSendJobType
  | Assessments.Jobs.ArticleInterestPredictJobType
  | Assessments.Jobs.InterestModelTrainJobType
  | Assessments.Jobs.ArticleClickbaitAssessJobType;

const retry = new bg.JobRetryPolicyCompositeStrategy([
  new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
  new bg.JobRetryPolicyBackoffStrategy(new bg.RetryBackoffLinearStrategy(tools.Duration.Minutes(1))),
]);

const WeeklySummaryEmailRenderer: Notifications.Services.WeeklySummaryEmailRenderer = {
  render: (content) => Emails.renderEmail(Emails.WeeklySummaryEmail, content),
};

const UnreadReminderEmailRenderer: Notifications.Services.UnreadReminderEmailRenderer = {
  render: (content) => Emails.renderEmail(Emails.CallToActionEmail, content),
};

export async function createJobQueue(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Promise<{
  JobQueue: bg.JobQueuePort<AcceptedJob>;
  NewspaperJobQueue: bg.JobQueuePort<AcceptedJob>;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  JobQueueStatsProvider: bg.JobQueueStatsProviderPort;
  JobPruner: bg.JobPrunerPort;
}> {
  const store = new bg.JobQueueSqliteStore({
    database: Env.type === bg.NodeEnvironmentEnum.test ? ":memory:" : "jobs.db",
  });
  await new bg.JobRecovererSqliteAdapter({ db: store.db }).recover();

  const JobDispatcher: bg.JobDispatcherPort<AcceptedJob> = { enqueue: (job) => JobQueue.enqueue(job) };
  const JobHandler = new bg.HandlerWithLoggerStrategy(deps);

  const registry = new bg.JobRegistryAdapter<AcceptedJob>({
    [bg.System.Jobs.SEND_EMAIL_JOB]: {
      schema: bg.System.Jobs.SendEmailJobSchema,
      retry,
      handler: bg.System.JobHandlers.SendEmailJobHandler(deps),
    },
    [Notifications.Jobs.WEEKLY_SUMMARY_COMPOSE_JOB]: {
      schema: Notifications.Jobs.WeeklySummaryComposeJobSchema,
      retry,
      handler: Notifications.JobHandlers.WeeklySummaryComposeJobHandler(
        { EMAIL_FROM: Env.EMAIL_FROM, BETTER_AUTH_URL: Env.BETTER_AUTH_URL },
        { ...deps, JobDispatcher, WeeklySummaryEmailRenderer },
      ),
    },
    [Notifications.Jobs.UNREAD_REMINDER_COMPOSE_JOB]: {
      schema: Notifications.Jobs.UnreadReminderComposeJobSchema,
      retry,
      handler: Notifications.JobHandlers.UnreadReminderComposeJobHandler(
        { EMAIL_FROM: Env.EMAIL_FROM, BETTER_AUTH_URL: Env.BETTER_AUTH_URL },
        { ...deps, JobDispatcher, UnreadReminderEmailRenderer },
      ),
    },
    [Articles.Jobs.ARTICLE_RESURFACE_JOB]: {
      schema: Articles.Jobs.ArticleResurfaceJobSchema,
      retry,
      handler: JobHandler.handle(Articles.JobHandlers.ArticleResurfaceJobHandler(deps)),
    },
    [Sources.Jobs.SOURCE_CRAWL_JOB]: {
      schema: Sources.Jobs.SourceCrawlJobSchema,
      retry: new bg.JobRetryPolicyCompositeStrategy([
        new bg.JobRetryPolicyErrorFilterStrategy({
          retry: (error) => error.message === Sources.Ports.FeedReaderError.Unreadable,
        }),
        new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
        new bg.JobRetryPolicyBackoffStrategy(new bg.RetryBackoffLinearStrategy(tools.Duration.Minutes(1))),
      ]),
      handler: JobHandler.handle(Sources.JobHandlers.SourceCrawlJobHandler(deps)),
    },
    [Sources.Jobs.SOURCE_FEED_PROBE_JOB]: {
      schema: Sources.Jobs.SourceFeedProbeJobSchema,
      retry,
      handler: JobHandler.handle(
        Sources.JobHandlers.SourceFeedProbeJobHandler({
          ...deps,
          SourceUrlResolver: new Sources.Services.SourceUrlResolver(deps),
        }),
      ),
    },
    [Sources.Jobs.SOURCE_ICON_CHECK_JOB]: {
      schema: Sources.Jobs.SourceIconCheckJobSchema,
      retry: new bg.JobRetryPolicyNoopStrategy(),
      handler: JobHandler.handle(
        Sources.JobHandlers.SourceIconCheckJobHandler({
          ...deps,
          SourceIconResolver: new Sources.Services.SourceIconResolver(deps),
        }),
      ),
    },
    [Newspapers.Jobs.NEWSPAPER_SEND_JOB]: {
      schema: Newspapers.Jobs.NewspaperSendJobSchema,
      retry: new bg.JobRetryPolicyNoopStrategy(),
      handler: JobHandler.handle(
        Newspapers.JobHandlers.NewspaperSendJobHandler(
          { EMAIL_FROM: Env.EMAIL_FROM },
          { ...deps, repo: deps.NewspaperRepository },
        ),
      ),
    },
    [Assessments.Jobs.ARTICLE_INTEREST_PREDICT_JOB]: {
      schema: Assessments.Jobs.ArticleInterestPredictJobSchema,
      retry,
      handler: JobHandler.handle(Assessments.JobHandlers.ArticleInterestPredictJobHandler(deps)),
    },
    [Assessments.Jobs.INTEREST_MODEL_TRAIN_JOB]: {
      schema: Assessments.Jobs.InterestModelTrainJobSchema,
      retry: new bg.JobRetryPolicyNoopStrategy(),
      handler: JobHandler.handle(Assessments.JobHandlers.InterestModelTrainJobHandler(deps)),
    },
    [Assessments.Jobs.ARTICLE_CLICKBAIT_ASSESS_JOB]: {
      schema: Assessments.Jobs.ArticleClickbaitAssessJobSchema,
      retry: new bg.JobRetryPolicyCompositeStrategy([
        new bg.JobRetryPolicyErrorFilterStrategy({
          retry: (error) => error.message !== Assessments.Ports.ClickbaitAssessorError.ResponseInvalid,
        }),
        new bg.JobRetryPolicyLimitStrategy(tools.Int.nonNegative(3)),
        new bg.JobRetryPolicyBackoffStrategy(new bg.RetryBackoffLinearStrategy(tools.Duration.Minutes(1))),
      ]),
      handler: JobHandler.handle(Assessments.JobHandlers.ArticleClickbaitAssessJobHandler(deps)),
    },
  });

  const claimer = new bg.JobClaimerSqliteAdapter({ db: store.db, ...deps });

  const config = {
    registry,
    enqueuer: new bg.JobEnqueuerSqliteAdapter({ db: store.db, ...deps }),
    completer: new bg.JobCompleterSqliteAdapter({ db: store.db }),
    failer: new bg.JobFailerSqliteAdapter({ db: store.db }),
    requeuer: new bg.JobRequeuerSqliteAdapter({ db: store.db, ...deps }),
    serializer: new bg.PayloadSerializerJsonAdapter(),
  };

  const inner = new bg.JobQueueAdapter<AcceptedJob>({
    ...config,
    claimer: {
      claim: (names, limit) =>
        claimer.claim(
          names.filter((name) => name !== Newspapers.Jobs.NEWSPAPER_SEND_JOB),
          limit,
        ),
    },
  });

  const newspaperInner = new bg.JobQueueAdapter<AcceptedJob>({
    ...config,
    claimer: { claim: (_names, limit) => claimer.claim([Newspapers.Jobs.NEWSPAPER_SEND_JOB], limit) },
  });

  const JobQueue = new bg.JobQueueWithLoggerAdapter<AcceptedJob>({ inner, ...deps });
  const NewspaperJobQueue = new bg.JobQueueWithLoggerAdapter<AcceptedJob>({ inner: newspaperInner, ...deps });

  const EnvironmentJobQueue = {
    [bg.NodeEnvironmentEnum.local]: JobQueue,
    [bg.NodeEnvironmentEnum.test]: new bg.JobQueueAdapterNoop<AcceptedJob>({ registry }),
    [bg.NodeEnvironmentEnum.staging]: new bg.JobQueueAdapterNoop<AcceptedJob>({ registry }),
    [bg.NodeEnvironmentEnum.production]: JobQueue,
  }[Env.type];

  const EnvironmentNewspaperJobQueue = {
    [bg.NodeEnvironmentEnum.local]: NewspaperJobQueue,
    [bg.NodeEnvironmentEnum.test]: new bg.JobQueueAdapterNoop<AcceptedJob>({ registry }),
    [bg.NodeEnvironmentEnum.staging]: new bg.JobQueueAdapterNoop<AcceptedJob>({ registry }),
    [bg.NodeEnvironmentEnum.production]: NewspaperJobQueue,
  }[Env.type];

  return {
    JobQueue: EnvironmentJobQueue,
    NewspaperJobQueue: EnvironmentNewspaperJobQueue,
    JobDispatcher: EnvironmentJobQueue,

    JobQueueStatsProvider: {
      [bg.NodeEnvironmentEnum.local]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.test]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.staging]: new bg.JobQueueStatsProviderNoopAdapter(),
      [bg.NodeEnvironmentEnum.production]: new bg.JobQueueStatsProviderSqliteAdapter(store),
    }[Env.type],

    JobPruner: {
      [bg.NodeEnvironmentEnum.local]: new bg.JobPrunerNoopAdapter(),
      [bg.NodeEnvironmentEnum.test]: new bg.JobPrunerNoopAdapter(),
      [bg.NodeEnvironmentEnum.staging]: new bg.JobPrunerNoopAdapter(),
      [bg.NodeEnvironmentEnum.production]: new bg.JobPrunerSqliteAdapter({ db: store.db, ...deps }),
    }[Env.type],
  };
}
