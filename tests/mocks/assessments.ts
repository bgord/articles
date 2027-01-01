import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import { ArticleMarkerEnum } from "+app/services/article-cues";
import type { InterestModelBagOfWords } from "+infra/adapters/assessments/interest-model-trainer";
import {
  articleArchiveCursor,
  articleArchiveItem,
  articleDescription,
  articleId,
  articleSourceRss,
  articleSourceWeb,
  articleTitle,
  articleUnreadListItem,
  articleUnreadListItemRss,
  articleUrl,
  sourceArticle,
  sourceGetResponse,
} from "./articles";
import { userId } from "./auth";
import { GenericHourHasPassedEvent } from "./notifications";
import { correlationId, expectAnyId, revision, T0 } from "./shared";

export const articleInterest = v.parse(Assessments.VO.Probability, 0.8);

export const interestProbability = {
  belowLikely: v.parse(Assessments.VO.Probability, 0.39),
  likely: v.parse(Assessments.VO.Probability, 0.4),
};

export const articleInterests = new Map([[articleId, articleInterest]]);

export const articleClickbaits = new Map([[articleId, true]]);

export const articleAssessments = {
  interest: articleInterest,
  likelyInteresting: true,
  clickbait: true,
} satisfies Assessments.Services.ArticleAssessmentsType;

export const articleAssessmentsWithoutClickbait = {
  ...articleAssessments,
  clickbait: null,
} satisfies Assessments.Services.ArticleAssessmentsType;

export const articleAssessmentsMissing = {
  interest: null,
  likelyInteresting: false,
  clickbait: null,
} satisfies Assessments.Services.ArticleAssessmentsType;

export const articleCues = {
  interest: articleInterest,
  markers: [ArticleMarkerEnum.likely_interesting, ArticleMarkerEnum.clickbait],
};

const articleCuesWithoutInterest = {
  interest: null,
  markers: [ArticleMarkerEnum.clickbait],
};

export const articleCuesMissing = { interest: null, markers: [] };

export const articleCuesLikelyInteresting = {
  ...articleCues,
  markers: [ArticleMarkerEnum.likely_interesting],
};

export const articleCuesRareSource = {
  ...articleCues,
  markers: [ArticleMarkerEnum.likely_interesting, ArticleMarkerEnum.rare_source],
};

export const articleCuesClickbaitRareSource = {
  ...articleCues,
  markers: [ArticleMarkerEnum.likely_interesting, ArticleMarkerEnum.clickbait, ArticleMarkerEnum.rare_source],
};

export const articleUnreadItem = { ...articleUnreadListItem, cues: articleCues };

export const articleUnreadItemWithoutInterest = {
  ...articleUnreadListItem,
  cues: articleCuesWithoutInterest,
};

export const articleUnreadItemWithoutClickbait = {
  ...articleUnreadListItem,
  cues: articleCuesLikelyInteresting,
};

export const articleUnreadItemRareSource = {
  ...articleUnreadListItemRss,
  cues: articleCuesClickbaitRareSource,
};

export const articleArchiveInterestResponse = {
  data: { entries: [{ ...articleArchiveItem, cues: articleCues }], next: articleArchiveCursor },
  count: 1,
};

export const articleArchiveWithoutInterestResponse = {
  data: {
    entries: [{ ...articleArchiveItem, cues: articleCuesWithoutInterest }],
    next: articleArchiveCursor,
  },
  count: 1,
};

export const articleArchiveWithoutClickbaitResponse = {
  data: {
    entries: [{ ...articleArchiveItem, cues: articleCuesLikelyInteresting }],
    next: articleArchiveCursor,
  },
  count: 1,
};

export const sourceGetInterestResponse = {
  ...sourceGetResponse,
  articles: { entries: [{ ...sourceArticle, cues: articleCues }], next: null },
};

export const interestModelVersion = v.parse(Assessments.VO.InterestModelVersion, 1);

export const articleAssessmentText = new Assessments.Services.ArticleAssessmentText(
  "example.com",
  `Autumn comfort cat photos. ${articleDescription}`,
);

export const interestArticle = {
  text: articleAssessmentText,
  source: articleSourceRss,
} satisfies Assessments.Ports.InterestArticle;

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

export const clickbaitAssessorApiKey = "groq-api-key";

export const clickbaitCompletion = {
  choices: [{ message: { content: JSON.stringify({ clickbait: true }) } }],
};

export const clickbaitCompletionNotJson = { choices: [{ message: { content: "clickbait" } }] };

export const clickbaitCompletionInvalidAnswer = {
  choices: [{ message: { content: JSON.stringify({ clickbait: "yes" }) } }],
};

export const GenericArticleClickbaitAssessJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "ARTICLE_CLICKBAIT_ASSESS_JOB",
  revision: revision.value,
  payload: { articleId },
} satisfies Assessments.Jobs.ArticleClickbaitAssessJobType;

export const interestTrainingArticleRead = {
  url: articleUrl.get(),
  title: articleTitle,
  description: articleDescription,
  status: Articles.VO.ArticleStatusEnum.read,
  source: articleSourceRss,
  opened: false,
  addedAt: T0.ms,
  decidedAt: T0.ms,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleDismissed = {
  url: articleUrl.get(),
  title: articleTitle,
  description: articleDescription,
  status: Articles.VO.ArticleStatusEnum.dismissed,
  source: articleSourceRss,
  opened: false,
  addedAt: T0.ms,
  decidedAt: T0.ms,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleUnread = {
  url: articleUrl.get(),
  title: articleTitle,
  description: articleDescription,
  status: Articles.VO.ArticleStatusEnum.unread,
  source: articleSourceRss,
  opened: false,
  addedAt: T0.ms,
  decidedAt: T0.ms,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleWithoutTitle = {
  url: articleUrl.get(),
  title: null,
  description: articleDescription,
  status: Articles.VO.ArticleStatusEnum.read,
  source: articleSourceRss,
  opened: false,
  addedAt: T0.ms,
  decidedAt: T0.ms,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleHistoryStart = {
  ...interestTrainingArticleRead,
  addedAt: T0.subtract(tools.Duration.Days(720)).add(tools.Duration.Ms(1)).ms,
} satisfies Assessments.Queries.InterestTrainingArticle;

export const interestTrainingArticleBeforeHistory = {
  ...interestTrainingArticleRead,
  addedAt: T0.subtract(tools.Duration.Days(720)).ms,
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
  article: interestArticle,
  label: Assessments.VO.InterestLabelEnum.positive,
  addedAt: T0.ms,
  decidedAt: T0.ms,
} satisfies Assessments.Ports.InterestTrainingSample;

export const interestTrainingSampleNegative = {
  article: interestArticle,
  label: Assessments.VO.InterestLabelEnum.negative,
  addedAt: T0.ms,
  decidedAt: T0.ms,
} satisfies Assessments.Ports.InterestTrainingSample;

export const interestTrainingSamples = [
  ...Array(50).fill(interestTrainingSamplePositive),
  ...Array(50).fill(interestTrainingSampleNegative),
];

const interestModelBagOfWords = {
  weights: new Float32Array(0),
  bias: 0,
  pickRates: { at: T0.ms, tallies: [] },
  positives: 50,
  negatives: 50,
} satisfies InterestModelBagOfWords;

export const interestModelCandidate = {
  auc: v.parse(Assessments.VO.Probability, 0.65),
  model: interestModelBagOfWords,
} satisfies Assessments.Ports.InterestModelCandidate<InterestModelBagOfWords>;

export const interestModelCandidateAboveThreshold = {
  auc: v.parse(Assessments.VO.Probability, 0.66),
  model: interestModelBagOfWords,
} satisfies Assessments.Ports.InterestModelCandidate<InterestModelBagOfWords>;

export const interestModelCandidateInaccurate = {
  auc: v.parse(Assessments.VO.Probability, 0.64),
  model: interestModelBagOfWords,
} satisfies Assessments.Ports.InterestModelCandidate<InterestModelBagOfWords>;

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

export const interestModelBagOfWordsConfig = { database: ":memory:" };

// One sample a day, so the last seven of each label make the holdout week.
const interestModelSampleTimes = (index: number) => ({
  addedAt: T0.add(tools.Duration.Days(index)).ms,
  decidedAt: T0.add(tools.Duration.Days(index)).add(tools.Duration.Hours(1)).ms,
});

const interestModelPositiveSamples = Array.from({ length: 16 }, (_, index) => ({
  article: {
    text: new Assessments.Services.ArticleAssessmentText("example.com", `positive ${index}`),
    source: articleSourceRss,
  },
  label: Assessments.VO.InterestLabelEnum.positive,
  ...interestModelSampleTimes(index),
}));

const interestModelNegativeSamples = Array.from({ length: 16 }, (_, index) => ({
  article: {
    text: new Assessments.Services.ArticleAssessmentText("example.com", `negative ${index}`),
    source: articleSourceWeb,
  },
  label: Assessments.VO.InterestLabelEnum.negative,
  ...interestModelSampleTimes(index),
}));

export const interestModelSamples = [...interestModelPositiveSamples, ...interestModelNegativeSamples];

export const interestModelSamplesTied = [
  ...interestModelPositiveSamples,
  ...interestModelPositiveSamples.map((sample) => ({
    ...sample,
    label: Assessments.VO.InterestLabelEnum.negative,
  })),
];

export const interestModelSamplesHoldoutWithoutPositives = [
  ...interestModelPositiveSamples.slice(0, 2),
  ...interestModelNegativeSamples,
];

// The taste flipped a year ago: the same headlines used to be picked, and are dismissed now.
export const interestModelSamplesTasteChanged = [
  ...interestModelSamples,
  ...interestModelSamples.map((sample) => ({
    ...sample,
    label:
      sample.label === Assessments.VO.InterestLabelEnum.positive
        ? Assessments.VO.InterestLabelEnum.negative
        : Assessments.VO.InterestLabelEnum.positive,
    addedAt: tools.Timestamp.fromNumber(sample.addedAt).subtract(tools.Duration.Days(360)).ms,
    decidedAt: tools.Timestamp.fromNumber(sample.decidedAt).subtract(tools.Duration.Days(360)).ms,
  })),
];

// Contradicting samples from before the newest week, decided only during it: validation must not learn from them.
export const interestModelSamplesDecidedLate = [
  ...interestModelSamples,
  ...Array.from({ length: 4 }, () => interestModelSamples)
    .flat()
    .map((sample) => ({
      ...sample,
      label:
        sample.label === Assessments.VO.InterestLabelEnum.positive
          ? Assessments.VO.InterestLabelEnum.negative
          : Assessments.VO.InterestLabelEnum.positive,
      addedAt: T0.ms,
      decidedAt: T0.add(tools.Duration.Days(15)).ms,
    })),
];

export const interestArticlePositive = {
  text: new Assessments.Services.ArticleAssessmentText("example.com", "positive 100"),
  source: articleSourceRss,
} satisfies Assessments.Ports.InterestArticle;

export const interestArticleNegative = {
  text: new Assessments.Services.ArticleAssessmentText("example.com", "negative 100"),
  source: articleSourceWeb,
} satisfies Assessments.Ports.InterestArticle;

export const interestArticleUnseenRss = {
  text: new Assessments.Services.ArticleAssessmentText("example.com", "unseen"),
  source: articleSourceRss,
} satisfies Assessments.Ports.InterestArticle;

export const interestArticleUnseenWeb = {
  text: new Assessments.Services.ArticleAssessmentText("example.com", "unseen"),
  source: articleSourceWeb,
} satisfies Assessments.Ports.InterestArticle;

export const interestModelAuc = v.parse(Assessments.VO.Probability, 1);

export const interestModelAucTied = v.parse(Assessments.VO.Probability, 0.5);

export const interestModelVersionSecond = v.parse(Assessments.VO.InterestModelVersion, 2);
