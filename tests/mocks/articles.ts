// cSpell:ignore oembed nytimes anexample
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Sources from "+sources";
import type { ArticleListSource } from "+infra/adapters/articles/article-list-source.mapper";
import { SourceIconPath } from "+infra/adapters/sources/source-icon-path";
import { userId } from "./auth";
import {
  actionAvailable,
  actionUnavailable,
  commit,
  correlationId,
  expectAnyId,
  passageOfTimeStream,
  revision,
  T0,
} from "./shared";
import { sourceFeedTitle, sourceId, sourceListItem, sourceUrlParts } from "./sources";

export const articleId = v.parse(Articles.VO.ArticleId, "3b0f6a8e-2c71-4d5a-9e14-7f8a1c2d3e4b");

export const anotherArticleId = v.parse(Articles.VO.ArticleId, "4c1a7b9f-3d82-4e6b-8f25-8a9b2d3e4f5c");

const thirdArticleId = v.parse(Articles.VO.ArticleId, "5d2b8c0a-4e93-4f7c-9a36-9b0c3e4f5a6d");

const fourthArticleId = v.parse(Articles.VO.ArticleId, "6e3c9d1b-5fa4-4a8d-8b47-0c1d4f5a6b7e");

export const articleStream = v.parse(bg.EventStream, `article_${articleId}`);

const articleSignalsStream = v.parse(bg.EventStream, `article_signals_${articleId}`);
const articleFavoriteStream = v.parse(bg.EventStream, `article_favorite_${articleId}`);

export const articleUrl = Articles.VO.ArticleUrl.fromString(
  "https://example.com/autumn-comfort-cat-photos",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleCommentsUrl = v.parse(Articles.VO.ArticleUrlValue, "https://news.example.com/item?id=1");

export const articleTitle = v.parse(Articles.VO.ArticleTitle, "Autumn comfort cat photos");

export const articleDescription = v.parse(
  Articles.VO.ArticleDescription,
  "Writing at the end of the world, from Iceland",
);

export const articleReadingTime = tools.Int.positive(1);

export const articleSourceWeb = {
  type: Articles.VO.ArticleSourceTypeEnum.web,
} satisfies Articles.VO.ArticleSourceType;

export const articleSourceRss = {
  type: Articles.VO.ArticleSourceTypeEnum.rss,
  sourceId,
} satisfies Articles.VO.ArticleSourceType;

export const GenericArticleAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 2,
  commit,
  name: "ARTICLE_ADDED_EVENT",
  payload: {
    articleId,
    url: articleUrl.get(),
    title: articleTitle,
    description: articleDescription,
    readingTime: articleReadingTime,
    kind: Articles.VO.ArticleKindEnum.article,
    source: articleSourceWeb,
    userId,
  },
} satisfies Articles.Events.ArticleAddedEventType;

export const GenericArticleAddedFromRssEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 2,
  commit,
  name: "ARTICLE_ADDED_EVENT",
  payload: {
    articleId,
    url: articleUrl.get(),
    commentsUrl: articleCommentsUrl,
    title: articleTitle,
    description: articleDescription,
    readingTime: articleReadingTime,
    kind: Articles.VO.ArticleKindEnum.article,
    source: articleSourceRss,
    userId,
  },
} satisfies Articles.Events.ArticleAddedEventType;

export const GenericArticleAddedFromRssWithoutCommentsEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 2,
  commit,
  name: "ARTICLE_ADDED_EVENT",
  payload: {
    articleId,
    url: articleUrl.get(),
    title: articleTitle,
    description: articleDescription,
    readingTime: articleReadingTime,
    kind: Articles.VO.ArticleKindEnum.article,
    source: articleSourceRss,
    userId,
  },
} satisfies Articles.Events.ArticleAddedEventType;

export const GenericArticleAddedWithoutMetadataEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 2,
  commit,
  name: "ARTICLE_ADDED_EVENT",
  payload: {
    articleId,
    url: articleUrl.get(),
    kind: Articles.VO.ArticleKindEnum.article,
    source: articleSourceWeb,
    userId,
  },
} satisfies Articles.Events.ArticleAddedEventType;

export const GenericArticleAddedVideoEvent = {
  ...GenericArticleAddedEvent,
  payload: { ...GenericArticleAddedEvent.payload, kind: Articles.VO.ArticleKindEnum.video },
} satisfies Articles.Events.ArticleAddedEventType;

export const GenericArticleAddedEventV1 = {
  ...GenericArticleAddedEvent,
  version: 1,
  payload: {
    articleId,
    url: articleUrl.get(),
    title: articleTitle,
    description: articleDescription,
    readingTime: articleReadingTime,
    source: articleSourceWeb,
    userId,
  },
} satisfies bg.GenericEvent;

export const GenericArticleReadEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_READ_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleReadEventType;

export const GenericArticleDismissedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_DISMISSED_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleDismissedEventType;

export const GenericArticleRestoredEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_RESTORED_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleRestoredEventType;

const articleListItem = {
  id: articleId,
  url: { full: articleUrl.get(), host: articleUrl.host(), path: articleUrl.path() },
  open: {
    article: articleUrl.get(),
    homepage: v.parse(Articles.VO.ArticleUrlValue, "https://example.com"),
    comments: null,
  },
  kind: Articles.VO.ArticleKindEnum.article,
  title: articleTitle,
  description: articleDescription,
  readingTime: articleReadingTime,
  source: { type: Articles.VO.ArticleSourceTypeEnum.web },
  revision: v.parse(tools.RevisionValue, 0),
  createdAt: T0.ms,
} satisfies Articles.Queries.ArticleListItem<ArticleListSource>;

export const articleUnreadListItem = {
  ...articleListItem,
  updatedAt: T0.ms,
  actions: { sourceAdd: actionAvailable, newspaperAdd: actionAvailable },
} satisfies Articles.Queries.ArticleUnreadListItem<ArticleListSource>;

export const articleListSourceRss = {
  type: Articles.VO.ArticleSourceTypeEnum.rss,
  sourceId,
  url: sourceUrlParts,
  title: sourceFeedTitle,
  status: Sources.VO.SourceStatusEnum.active,
  iconUrl: SourceIconPath.of(sourceId, "image/png"),
} satisfies ArticleListSource;

export const articleUnreadListItemRss = {
  ...articleUnreadListItem,
  source: articleListSourceRss,
} satisfies Articles.Queries.ArticleUnreadListItem<ArticleListSource>;

export const articleListSourceRssAnotherHost = {
  ...articleListSourceRss,
  url: {
    full: v.parse(Sources.VO.SourceUrlValue, "https://feeds.example.org/rss.xml"),
    host: v.parse(Sources.VO.SourceHost, "feeds.example.org"),
    path: "/rss.xml",
    initial: "F",
  },
} satisfies ArticleListSource;

export const articleContent = {
  userId,
  url: articleUrl.get(),
  title: articleTitle,
  description: articleDescription,
  source: articleSourceRss,
} satisfies Articles.Queries.ArticleContent;

export const articleContentWithoutTitle = {
  ...articleContent,
  title: null,
} satisfies Articles.Queries.ArticleContent;

export const articleArchiveItem = {
  ...articleListItem,
  status: Articles.VO.ArticleStatusEnum.read,
  favorite: false,
  updatedAt: T0.ms,
  searchReveal: null,
  actions: { restore: actionUnavailable },
} satisfies Articles.Queries.ArticleArchiveItem<ArticleListSource>;

export const sourceArticle = {
  ...articleListItem,
  source: articleListSourceRss,
  status: Articles.VO.ArticleStatusEnum.dismissed,
} satisfies Sources.Queries.SourceArticle<ArticleListSource>;

export const sourceGetResponse = {
  data: sourceListItem,
  articles: { entries: [sourceArticle], next: null },
  count: tools.Int.nonNegative(1),
} satisfies Sources.Queries.SourceGetResponse<ArticleListSource>;

export const sourceArticleCursor = v.parse(Sources.VO.SourceArticleCursor, {
  createdAt: T0.ms,
  id: articleId,
});

export const articleArchiveCursor = v.parse(Articles.VO.ArticleArchiveCursor, {
  updatedAt: T0.ms,
  id: articleId,
});

export const articleUnreadCursor = v.parse(Articles.VO.ArticleUnreadCursor, {
  updatedAt: T0.ms,
  id: articleId,
});

export const articleArchiveSearch = v.parse(Articles.VO.ArticleArchiveSearch, "comfort");

export const articleArchiveSearchDescription = v.parse(Articles.VO.ArticleArchiveSearch, "ICELAND");

export const articleArchiveSearchUrl = v.parse(Articles.VO.ArticleArchiveSearch, "example.com");

export const articleArchiveSearchUnmatched = v.parse(Articles.VO.ArticleArchiveSearch, "zebra");

export const articleArchiveResponse = {
  data: { entries: [articleArchiveItem], next: articleArchiveCursor },
  count: tools.Int.nonNegative(1),
} satisfies Articles.Queries.ArticleArchiveResponse<ArticleListSource>;

export const articleHtml = `<html><head><meta property="og:type" content="article"><meta property="og:title" content="${articleTitle}"><meta property="og:description" content="${articleDescription}"></head><body></body></html>`;

export const articleHtmlVideo = `<html><head><meta property="og:type" content="video.other"><meta property="og:title" content="${articleTitle}"></head><body></body></html>`;

export const articleHtmlWithoutMetatags = "<html><head><title>Untitled</title></head><body></body></html>";

export const articleHtmlBlankMetatags =
  '<html><head><meta property="og:title" content="   "><meta property="og:description" content=" "></head></html>';

export const articleHtmlLongMetatags = `<html><head><meta property="og:title" content="${"a".repeat(300)}"><meta property="og:description" content="${"b".repeat(1100)}"></head></html>`;

export const articleHtmlWithoutBody = `<html><title>Untitled</title><div>${`<p>${"This is an example".repeat(10)}</p>`.repeat(3)}</div></html>`;

export const htmlHeaders = { "content-type": "text/html; charset=utf-8" };

export const articleYoutubeVideoUrl = Articles.VO.ArticleUrl.fromString(
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const GenericArticleAddedYoutubeEventV1 = {
  ...GenericArticleAddedEventV1,
  payload: { ...GenericArticleAddedEventV1.payload, url: articleYoutubeVideoUrl.get() },
} satisfies bg.GenericEvent;

export const GenericArticleAddedYoutubeEvent = {
  ...GenericArticleAddedEvent,
  payload: {
    ...GenericArticleAddedEvent.payload,
    url: articleYoutubeVideoUrl.get(),
    kind: Articles.VO.ArticleKindEnum.video,
  },
} satisfies Articles.Events.ArticleAddedEventType;

export const articleYoutubeVideoUrlWithoutWww = Articles.VO.ArticleUrl.fromString(
  "https://youtube.com/watch?v=dQw4w9WgXcQ",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleYoutubeShortsUrl = Articles.VO.ArticleUrl.fromString(
  "https://www.youtube.com/shorts/dQw4w9WgXcQ",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleYoutubeLiveUrl = Articles.VO.ArticleUrl.fromString(
  "https://www.youtube.com/live/dQw4w9WgXcQ",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleYoutubeShortUrl = Articles.VO.ArticleUrl.fromString(
  "https://youtu.be/dQw4w9WgXcQ",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleYoutubeHandleUrl = Articles.VO.ArticleUrl.fromString(
  "https://www.youtube.com/@veritasium",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleYoutubeNestedWatchUrl = Articles.VO.ArticleUrl.fromString(
  "https://www.youtube.com/channel/watch",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleYoutubeWatchingUrl = Articles.VO.ArticleUrl.fromString(
  "https://www.youtube.com/watching",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleNonYoutubeWatchUrl = Articles.VO.ArticleUrl.fromString(
  "https://example.com/watch?v=dQw4w9WgXcQ",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleYoutubeOembed = { title: articleTitle, type: "video" };

export const articleYoutubeOembedNotVideo = { title: articleTitle, type: "rich" };

export const articleYoutubeOembedLongTitle = { title: "a".repeat(300), type: "video" };

export const articleYoutubeOembedBlankTitle = { title: "   ", type: "video" };

export const articleYoutubeOembedInvalid = { author_name: "Author" };

export const articleTitleTokens = [
  v.parse(Articles.VO.ArticleTitleToken, "autumn"),
  v.parse(Articles.VO.ArticleTitleToken, "comfort"),
  v.parse(Articles.VO.ArticleTitleToken, "cat"),
  v.parse(Articles.VO.ArticleTitleToken, "photos"),
];

export const articleTitleBlacklist = [v.parse(Articles.VO.ArticleTitleToken, "kubernetes")];

export const articleTitleBlacklistMatching = [v.parse(Articles.VO.ArticleTitleToken, "cat")];

export const articleTitleBlacklistToken = v.parse(Articles.VO.ArticleTitleToken, "kubernetes");

export const articleHostBlacklist = [v.parse(Articles.VO.ArticleHost, "nytimes.com")];

export const articleHostBlacklistMatching = [v.parse(Articles.VO.ArticleHost, "example.com")];

export const articleHostBlacklistHost = v.parse(Articles.VO.ArticleHost, "nytimes.com");

export const articleHost = v.parse(Articles.VO.ArticleHost, "example.com");

export const articleHostSubdomain = v.parse(Articles.VO.ArticleHost, "blog.www.example.com");

export const articleHostWithoutLabelBoundary = v.parse(Articles.VO.ArticleHost, "anexample.com");

export const articleHostBlacklistItem = {
  host: articleHostBlacklistHost,
  createdAt: T0.ms,
} satisfies Articles.Queries.ArticleHostBlacklistItem;

export const articleHostBlacklistResponse = {
  data: [articleHostBlacklistItem],
} satisfies Articles.Queries.ArticleHostBlacklistResponse;

export const articleHostBlacklistMatchingResponse = {
  data: [{ host: v.parse(Articles.VO.ArticleHost, "example.com"), createdAt: T0.ms }],
} satisfies Articles.Queries.ArticleHostBlacklistResponse;

export const articleTitleBlacklistItem = {
  token: articleTitleBlacklistToken,
  createdAt: T0.ms,
} satisfies Articles.Queries.ArticleTitleBlacklistItem;

export const articleTitleBlacklistResponse = {
  data: [articleTitleBlacklistItem],
} satisfies Articles.Queries.ArticleTitleBlacklistResponse;

export const articleTitleBlacklistMatchingResponse = {
  data: [{ token: v.parse(Articles.VO.ArticleTitleToken, "cat"), createdAt: T0.ms }],
} satisfies Articles.Queries.ArticleTitleBlacklistResponse;

const articleTitleBlacklistStream = v.parse(bg.EventStream, `article_title_blacklist_${userId}`);

export const GenericArticleTitleBlacklistTokenAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleTitleBlacklistStream,
  version: 1,
  commit,
  name: "ARTICLE_TITLE_BLACKLIST_TOKEN_ADDED_EVENT",
  payload: { token: articleTitleBlacklistToken, userId },
} satisfies Articles.Events.ArticleTitleBlacklistTokenAddedEventType;

export const GenericArticleTitleBlacklistTokenRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleTitleBlacklistStream,
  version: 1,
  commit,
  name: "ARTICLE_TITLE_BLACKLIST_TOKEN_REMOVED_EVENT",
  payload: { token: articleTitleBlacklistToken, userId },
} satisfies Articles.Events.ArticleTitleBlacklistTokenRemovedEventType;

const articleHostBlacklistStream = v.parse(bg.EventStream, `article_host_blacklist_${userId}`);

export const GenericArticleHostBlacklistHostAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleHostBlacklistStream,
  version: 1,
  commit,
  name: "ARTICLE_HOST_BLACKLIST_HOST_ADDED_EVENT",
  payload: { host: articleHostBlacklistHost, userId },
} satisfies Articles.Events.ArticleHostBlacklistHostAddedEventType;

export const GenericArticleHostBlacklistHostRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleHostBlacklistStream,
  version: 1,
  commit,
  name: "ARTICLE_HOST_BLACKLIST_HOST_REMOVED_EVENT",
  payload: { host: articleHostBlacklistHost, userId },
} satisfies Articles.Events.ArticleHostBlacklistHostRemovedEventType;

export const GenericArticleFavoriteAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleFavoriteStream,
  version: 1,
  commit,
  name: "ARTICLE_FAVORITE_ADDED_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleFavoriteAddedEventType;

export const GenericArticleFavoriteRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleFavoriteStream,
  version: 1,
  commit,
  name: "ARTICLE_FAVORITE_REMOVED_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleFavoriteRemovedEventType;

export const articleUrlWithMarketingParams = `${articleUrl.get()}?utm_source=newsletter&ref=homepage`;

export const GenericArticleOpenedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleSignalsStream,
  version: 1,
  commit,
  name: "ARTICLE_OPENED_EVENT",
  payload: { articleId, target: Articles.VO.ArticleOpenTargetOptions.article, requesterId: userId },
} satisfies Articles.Events.ArticleOpenedEventType;

export const GenericArticleHomepageOpenedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleSignalsStream,
  version: 1,
  commit,
  name: "ARTICLE_OPENED_EVENT",
  payload: { articleId, target: Articles.VO.ArticleOpenTargetOptions.homepage, requesterId: userId },
} satisfies Articles.Events.ArticleOpenedEventType;

export const GenericArticleCommentsOpenedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleSignalsStream,
  version: 1,
  commit,
  name: "ARTICLE_OPENED_EVENT",
  payload: { articleId, target: Articles.VO.ArticleOpenTargetOptions.comments, requesterId: userId },
} satisfies Articles.Events.ArticleOpenedEventType;

export const articleFacts = {
  status: Articles.VO.ArticleStatusEnum.unread,
  kind: Articles.VO.ArticleKindEnum.article,
  userId,
  favorite: false,
} satisfies Articles.Queries.ArticleFacts;

export const articleFactsRead = {
  status: Articles.VO.ArticleStatusEnum.read,
  kind: Articles.VO.ArticleKindEnum.article,
  userId,
  favorite: false,
} satisfies Articles.Queries.ArticleFacts;

export const articleFactsDismissed = {
  status: Articles.VO.ArticleStatusEnum.dismissed,
  kind: Articles.VO.ArticleKindEnum.article,
  userId,
  favorite: false,
} satisfies Articles.Queries.ArticleFacts;

export const articleFactsFavorite = {
  ...articleFactsRead,
  favorite: true,
} satisfies Articles.Queries.ArticleFacts;

export const articleFactsVideo = {
  ...articleFacts,
  kind: Articles.VO.ArticleKindEnum.video,
} satisfies Articles.Queries.ArticleFacts;

export const articleHtmlEncodedMetatags =
  '<html><head><meta property="og:title" content="Cats &amp; dogs"><meta property="og:description" content="It&#39;s &quot;fine&quot;"></head></html>';

export const articleHtmlNamedAndOutOfRangeEntities =
  '<html><head><meta property="og:title" content="&copy; 2026 &#x2014; &#99999999;"></head></html>';

export const articleResurfaceCandidate2022 = {
  articleId,
  revision: v.parse(tools.RevisionValue, 1),
  createdAt: tools.Timestamp.fromInstant(Temporal.Instant.from("2022-11-03T08:00:00Z")).ms,
} satisfies Articles.Queries.ArticleResurfaceCandidate;

export const articleResurfaceCandidate2023 = {
  articleId: anotherArticleId,
  revision: v.parse(tools.RevisionValue, 1),
  createdAt: tools.Timestamp.fromInstant(Temporal.Instant.from("2023-11-03T08:00:00Z")).ms,
} satisfies Articles.Queries.ArticleResurfaceCandidate;

export const articleResurfaceCandidate2024 = {
  articleId: thirdArticleId,
  revision: v.parse(tools.RevisionValue, 1),
  createdAt: tools.Timestamp.fromInstant(Temporal.Instant.from("2024-11-03T08:00:00Z")).ms,
} satisfies Articles.Queries.ArticleResurfaceCandidate;

export const articleResurfaceCandidate2025 = {
  articleId: fourthArticleId,
  revision: v.parse(tools.RevisionValue, 1),
  createdAt: tools.Timestamp.fromInstant(Temporal.Instant.from("2025-11-03T08:00:00Z")).ms,
} satisfies Articles.Queries.ArticleResurfaceCandidate;

const articleResurfaceSixAM = tools.Timestamp.fromInstant(Temporal.Instant.from("2026-11-03T06:00:00Z"));

export const articleResurfaceDay = tools.Day.fromTimestamp(articleResurfaceSixAM).toIsoId();

export const GenericHourHasPassedEventResurface = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: passageOfTimeStream,
  version: 1,
  commit,
  name: "HOUR_HAS_PASSED_EVENT",
  payload: { timestamp: articleResurfaceSixAM.ms },
} satisfies bg.System.Events.HourHasPassedEventType;

export const GenericArticleResurfaceJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "ARTICLE_RESURFACE_JOB",
  revision: revision.value,
  payload: { userId, day: articleResurfaceDay },
} satisfies Articles.Jobs.ArticleResurfaceJobType;
