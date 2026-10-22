import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import {
  articleArchiveCursor,
  articleArchiveItem,
  articleContent,
  articleContentWithoutTitle,
  articleDescription,
  articleId,
  articleListItem,
} from "./articles";
import { userId } from "./auth";
import { GenericHourHasPassedEvent } from "./notifications";
import { correlationId, expectAnyId, revision, T0 } from "./shared";

export const articleInterest = v.parse(Assessments.VO.Probability, 0.8);

export const articleInterests = new Map([[articleId, articleInterest]]);

export const articleUnreadItem = { ...articleListItem, interest: articleInterest };

export const articleUnreadItemWithoutInterest = { ...articleListItem, interest: null };

export const articleArchiveInterestResponse = {
  data: { entries: [{ ...articleArchiveItem, interest: articleInterest }], next: articleArchiveCursor },
};

export const articleArchiveWithoutInterestResponse = {
  data: { entries: [{ ...articleArchiveItem, interest: null }], next: articleArchiveCursor },
};

export const interestModelVersion = v.parse(Assessments.VO.InterestModelVersion, 1);

export const articleInterestText = `example.com — Autumn comfort cat photos. ${articleDescription}`;

export const articleInterestPrediction = {
  version: interestModelVersion,
  probability: articleInterest,
} satisfies Assessments.Ports.InterestPrediction;

export const GenericArticleInterestPredictJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "ARTICLE_INTEREST_PREDICT_JOB",
  revision: revision.value,
  payload: { articleId },
} satisfies Assessments.Jobs.ArticleInterestPredictJobType;

export const interestTrainingArticleRead = {
  ...articleContent,
  articleId,
  status: Articles.VO.ArticleStatusEnum.read,
  opened: false,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleDismissed = {
  ...articleContent,
  articleId,
  status: Articles.VO.ArticleStatusEnum.dismissed,
  opened: false,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleUnread = {
  ...articleContent,
  articleId,
  status: Articles.VO.ArticleStatusEnum.unread,
  opened: false,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleWithoutTitle = {
  ...articleContentWithoutTitle,
  articleId,
  status: Articles.VO.ArticleStatusEnum.read,
  opened: false,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticles = [
  ...Array(50).fill(interestTrainingArticleRead),
  ...Array(50).fill(interestTrainingArticleDismissed),
  interestTrainingArticleWithoutTitle,
];

export const interestTrainingArticlesNotEnough = [
  ...Array(49).fill(interestTrainingArticleRead),
  ...Array(50).fill(interestTrainingArticleDismissed),
];

export const interestTrainingSamplePositive = {
  text: articleInterestText,
  label: Assessments.VO.InterestLabelEnum.positive,
} satisfies Assessments.Ports.InterestTrainingSample;

export const interestTrainingSampleNegative = {
  text: articleInterestText,
  label: Assessments.VO.InterestLabelEnum.negative,
} satisfies Assessments.Ports.InterestTrainingSample;

export const interestTrainingSamples = [
  ...Array(50).fill(interestTrainingSamplePositive),
  ...Array(50).fill(interestTrainingSampleNegative),
];

export const interestModelTraining = {
  auc: v.parse(Assessments.VO.Probability, 0.72),
  activated: true,
} satisfies Assessments.Ports.InterestModelTraining;

export const GenericInterestModelTrainJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "INTEREST_MODEL_TRAIN_JOB",
  revision: revision.value,
  payload: { userId },
} satisfies Assessments.Jobs.InterestModelTrainJobType;

export const interestTrainingCounts = {
  positives: tools.Int.nonNegative(1),
  negatives: tools.Int.nonNegative(1),
};

export const interestTrainingCountsEmpty = {
  positives: tools.Int.nonNegative(0),
  negatives: tools.Int.nonNegative(0),
};

const sundayThreeAM = tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-05T03:00:00Z"));

export const GenericHourHasPassedEventSundayThreeAM = {
  ...GenericHourHasPassedEvent,
  payload: { timestamp: sundayThreeAM.ms },
} satisfies bg.System.Events.HourHasPassedEventType;

export const interestModelOllamaConfig = {
  url: "http://127.0.0.1:11434",
  embedder: "embedder:1",
  dimensions: 3,
  database: ":memory:",
  budget: tools.Size.fromMB(1),
};

export const interestModelOllamaConfigTightBudget = {
  ...interestModelOllamaConfig,
  budget: tools.Size.fromBytes(384),
};

export const interestModelPositiveSamples = Array.from({ length: 16 }, (_, index) => ({
  text: `positive ${index}`,
  label: Assessments.VO.InterestLabelEnum.positive,
}));

export const interestModelNegativeSamples = Array.from({ length: 16 }, (_, index) => ({
  text: `negative ${index}`,
  label: Assessments.VO.InterestLabelEnum.negative,
}));

export const interestModelSamples = [...interestModelPositiveSamples, ...interestModelNegativeSamples];

export const interestModelSamplesHoldoutWithoutPositives = [
  ...interestModelPositiveSamples.slice(0, 3),
  ...interestModelNegativeSamples,
];

export const interestModelEmbeddings = {
  embeddings: [...Array(16).fill([3, 0, 0]), ...Array(16).fill([0, 4, 0])],
};

export const interestModelEmbeddingsTied = { embeddings: Array(32).fill([1, 1, 0]) };

export const interestModelEmbeddingsHoldoutWithoutPositives = {
  embeddings: [...Array(3).fill([3, 0, 0]), ...Array(16).fill([0, 4, 0])],
};

export const interestModelEmbeddingPositive = { embeddings: [[3, 0, 0]] };

export const interestModelTrainingActivated = {
  auc: v.parse(Assessments.VO.Probability, 1),
  activated: true,
} satisfies Assessments.Ports.InterestModelTraining;

export const interestModelTrainingRejected = {
  auc: v.parse(Assessments.VO.Probability, 0.5),
  activated: false,
} satisfies Assessments.Ports.InterestModelTraining;

export const interestModelVersionSecond = v.parse(Assessments.VO.InterestModelVersion, 2);
