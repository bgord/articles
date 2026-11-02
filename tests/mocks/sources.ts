// cSpell:ignore oembed
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Sources from "+sources";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, revision, T0 } from "./shared";

export const sourceId = v.parse(Sources.VO.SourceId, "8c2d4f1a-6b3e-4a7c-9d5f-1e2a3b4c5d6e");

const sourceStream = v.parse(bg.EventStream, `source_${sourceId}`);

export const sourceUrl = v.parse(Sources.VO.SourceUrl, "https://example.com/feed.xml");

export const sourceUrlWithWww = v.parse(Sources.VO.SourceUrl, "https://www.example.com/feed.xml?format=atom");

export const GenericSourceAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: sourceStream,
  version: 1,
  commit,
  name: "SOURCE_ADDED_EVENT",
  payload: { sourceId, url: sourceUrl, userId },
} satisfies Sources.Events.SourceAddedEventType;

export const GenericSourceAddedEventWithWww = {
  ...GenericSourceAddedEvent,
  payload: { ...GenericSourceAddedEvent.payload, url: sourceUrlWithWww },
} satisfies Sources.Events.SourceAddedEventType;

export const GenericSourceRemovedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: sourceStream,
  version: 1,
  commit,
  name: "SOURCE_REMOVED_EVENT",
  payload: { sourceId, requesterId: userId },
} satisfies Sources.Events.SourceRemovedEventType;

export const sourceFeedTitle = v.parse(Sources.VO.SourceTitle, "Example");

export const sourceFeedItemUrl = "https://example.com/autumn-comfort-cat-photos";

export const sourceFeedItemAnotherUrl = "https://example.com/winter-comfort-cat-photos";

export const sourceFeedItemCommentsUrl = "https://news.example.com/item?id=1";

export const sourceFeedItemPublishedAt = v.parse(tools.TimestampValue, 1727776800000);

export const sourceFeedItemUpdatedAt = v.parse(tools.TimestampValue, 1727863200000);

export const sourceFeedRss = `<?xml version="1.0"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Example</title><link>https://example.com</link><atom:link href="${sourceUrl}" rel="self"/><item><title>Autumn</title><link>${sourceFeedItemUrl}</link><comments>${sourceFeedItemCommentsUrl}</comments><pubDate>Tue, 01 Oct 2024 10:00:00 GMT</pubDate></item><item><title>Winter</title><link> ${sourceFeedItemAnotherUrl} </link></item></channel></rss>`;

export const sourceFeedAtom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Example</title><link href="https://example.com/"/><entry><link rel="replies" href="${sourceFeedItemUrl}#comments"/><link rel="alternate" href="${sourceFeedItemUrl}"/><published>2024-10-01T10:00:00Z</published><updated>2024-10-02T10:00:00Z</updated></entry><entry><link href="${sourceFeedItemAnotherUrl}"/><updated>2024-10-02T10:00:00Z</updated></entry></feed>`;

export const sourceFeedTitleEncoded = v.parse(Sources.VO.SourceTitle, "Example's </> blog");

export const sourceFeedRssEncodedTitle = `<?xml version="1.0"?><rss version="2.0"><channel><title>Example&#39;s &lt;&#x2F;&gt; blog</title></channel></rss>`;

export const sourceFeedRssDocument = {
  rss: {
    channel: {
      title: "Example",
      item: [
        {
          title: "Autumn",
          link: [sourceFeedItemUrl],
          comments: sourceFeedItemCommentsUrl,
          pubDate: "Tue, 01 Oct 2024 10:00:00 GMT",
        },
        { title: "Winter", link: [sourceFeedItemAnotherUrl] },
      ],
    },
  },
};

export const sourceFeedRssDocumentInvalidItems = {
  rss: {
    channel: {
      title: "Example",
      item: [
        { title: "No link" },
        { title: "Empty link", link: [] },
        { title: "Link with attributes", link: [{ href: sourceFeedItemAnotherUrl }] },
        { link: [sourceFeedItemUrl], comments: { href: sourceFeedItemCommentsUrl }, pubDate: "yesterday" },
      ],
    },
  },
};

export const sourceFeedRssDocumentEmpty = { rss: { channel: { title: "Example" } } };

export const sourceFeedRssDocumentUntitled = { rss: { channel: {} } };

export const sourceFeedRssDocumentInvalidTitle = { rss: { channel: { title: "" } } };

export const sourceFeedAtomDocument = {
  feed: {
    title: "Example",
    entry: [
      {
        link: [
          { rel: "replies", href: `${sourceFeedItemUrl}#comments` },
          { rel: "alternate", href: sourceFeedItemUrl },
        ],
        published: "2024-10-01T10:00:00Z",
        updated: "2024-10-02T10:00:00Z",
      },
      { link: [{ href: sourceFeedItemAnotherUrl }], updated: "2024-10-02T10:00:00Z" },
    ],
  },
};

export const sourceFeedAtomDocumentInvalidEntries = {
  feed: {
    title: "Example",
    entry: [
      { title: "No link" },
      { link: [{ rel: "replies", href: `${sourceFeedItemUrl}#comments` }] },
      { link: [{ href: sourceFeedItemUrl }], published: "yesterday" },
    ],
  },
};

export const sourceFeedAtomDocumentEmpty = { feed: { title: "Example" } };

export const sourceFeedAtomDocumentHtmlTitle = { feed: { title: { "#text": "Example", type: "html" } } };

export const sourceFeedAtomDocumentUntitled = { feed: {} };

export const sourceFeedAtomDocumentInvalidTitle = { feed: { title: "" } };

export const sourceFeedHtmlDocument = { html: { head: { title: "Example" }, body: "" } };

export const sourceFeedHtml = "<html><head><title>Example</title></head><body></body></html>";

export const sourceFeedMalformed = "not xml <<<";

export const sourceFeedEtag = '"5f2a-1727776800"';

export const sourceFeedLastModified = "Tue, 01 Oct 2024 10:00:00 GMT";

export const sourcePageUrl = v.parse(Sources.VO.SourceUrl, "https://example.com/blog");

export const sourcePageAtomUrl = v.parse(Sources.VO.SourceUrl, "https://example.com/atom.xml");

export const sourcePageHtml = `<html><head><link rel="stylesheet" href="/style.css"><link rel="alternate" hreflang="pl" href="https://example.com/pl"><link rel="alternate" type="application/rss+xml" href="${sourceUrl}"><link rel="alternate" type="application/atom+xml" href="/atom.xml"></head><body></body></html>`;

export const sourcePageHtmlInvalidHref = `<html><head><link rel="alternate" type="application/rss+xml" href="http://["><link rel="alternate" type="application/rss+xml" href=""><link rel="alternate" type="application/atom+xml" href="/atom.xml"></head></html>`;

export const sourcePageHtmlWithoutLinks = "<html><head><title>Example</title></head><body></body></html>";

export const sourcePageDiscoveredLinks = [sourceUrl, sourcePageAtomUrl];

export const sourcePageDiscoveredLinksInvalid = ["not a url", `https://example.com/${"a".repeat(300)}`];

export const sourceYoutubeChannelUrl = v.parse(
  Sources.VO.SourceUrl,
  "https://www.youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeChannelVideosUrl = v.parse(
  Sources.VO.SourceUrl,
  "https://www.youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA/videos",
);

export const sourceYoutubeChannelUrlWithoutWww = v.parse(
  Sources.VO.SourceUrl,
  "https://youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeChannelUrlInvalidId = v.parse(
  Sources.VO.SourceUrl,
  "https://www.youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXAx",
);

export const sourceYoutubeChannelUrlOtherHost = v.parse(
  Sources.VO.SourceUrl,
  "https://example.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeHandleUrl = v.parse(Sources.VO.SourceUrl, "https://www.youtube.com/@veritasium");

export const sourceYoutubeFeedUrl = v.parse(
  Sources.VO.SourceUrl,
  "https://www.youtube.com/feeds/videos.xml?channel_id=UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeVideoUrl = v.parse(
  Sources.VO.SourceUrl,
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
);

export const sourceYoutubeOembed = { title: "Video", author_url: sourceYoutubeHandleUrl };

export const sourceYoutubeOembedInvalid = { title: "Video" };

export const sourceYoutubeChannelHtml = `<html><head><link rel="alternate" type="application/rss+xml" title="RSS" href="${sourceYoutubeFeedUrl}"></head><body></body></html>`;

export const sourcePageRssUrl = v.parse(Sources.VO.SourceUrl, "https://example.com/rss");

const sourcePageRssXmlUrl = v.parse(Sources.VO.SourceUrl, "https://example.com/rss.xml");

export const sourcePageCandidates = [
  sourcePageUrl,
  sourceUrl,
  sourcePageAtomUrl,
  sourcePageRssUrl,
  sourcePageRssXmlUrl,
  v.parse(Sources.VO.SourceUrl, "https://example.com/feed"),
  v.parse(Sources.VO.SourceUrl, "https://example.com/index.xml"),
  v.parse(Sources.VO.SourceUrl, "https://example.com/feeds.xml"),
  v.parse(Sources.VO.SourceUrl, "https://example.com/blog/rss.xml"),
];

export const sourcePageCandidatesWithoutDiscovered = [
  sourcePageUrl,
  sourcePageRssUrl,
  sourcePageRssXmlUrl,
  v.parse(Sources.VO.SourceUrl, "https://example.com/feed"),
  sourceUrl,
  v.parse(Sources.VO.SourceUrl, "https://example.com/index.xml"),
  sourcePageAtomUrl,
  v.parse(Sources.VO.SourceUrl, "https://example.com/feeds.xml"),
  v.parse(Sources.VO.SourceUrl, "https://example.com/blog/rss.xml"),
];

export const sourceCrawlFailure = {
  since: T0.subtract(tools.Duration.Days(2)).ms,
  error: "timeout.cancellable.exceeded",
} satisfies Sources.Services.SourceCrawlFailureRecord;

export const sourceCrawlFailureAtThreshold = {
  since: T0.subtract(tools.Duration.Days(1)).ms,
  error: "timeout.cancellable.exceeded",
} satisfies Sources.Services.SourceCrawlFailureRecord;

export const sourceCrawlFailureBelowThreshold = {
  since: T0.subtract(tools.Duration.Hours(1)).ms,
  error: "timeout.cancellable.exceeded",
} satisfies Sources.Services.SourceCrawlFailureRecord;

export const sourceAlarmFailing = {
  kind: Sources.VO.SourceAlarmKindEnum.failing,
  ...sourceCrawlFailure,
} satisfies Sources.Services.SourceAlarmFailing;

export const sourceArticleCounts = {
  total: tools.Int.nonNegative(10),
  unread: tools.Int.nonNegative(2),
  read: tools.Int.nonNegative(3),
  delivered: tools.Int.nonNegative(1),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsRounded = {
  total: tools.Int.nonNegative(4),
  unread: tools.Int.nonNegative(1),
  read: tools.Int.nonNegative(1),
  delivered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsAllDismissed = {
  total: tools.Int.nonNegative(12),
  unread: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsAllUnread = {
  total: tools.Int.nonNegative(3),
  unread: tools.Int.nonNegative(3),
  read: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsEmpty = {
  total: tools.Int.nonNegative(0),
  unread: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsAllDismissedAtThreshold = {
  total: tools.Int.nonNegative(10),
  unread: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsAllDismissedBelowThreshold = {
  total: tools.Int.nonNegative(12),
  unread: tools.Int.nonNegative(3),
  read: tools.Int.nonNegative(0),
  delivered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsReadRoundedToZero = {
  total: tools.Int.nonNegative(201),
  unread: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(1),
  delivered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceArticleCountsDelivered = {
  total: tools.Int.nonNegative(12),
  unread: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(1),
  delivered: tools.Int.nonNegative(1),
} satisfies Sources.Services.SourceArticleCounts;

export const sourceAlarmUnkept = {
  kind: Sources.VO.SourceAlarmKindEnum.unkept,
  considered: tools.Int.nonNegative(12),
  window: tools.Int.positive(90),
} satisfies Sources.Services.SourceAlarmUnkept;

export const sourceClickbaitCounts = {
  assessed: tools.Int.nonNegative(12),
  clickbait: tools.Int.nonNegative(8),
} satisfies Sources.Services.SourceClickbaitCounts;

export const sourceClickbaitCountsAtThreshold = {
  assessed: tools.Int.nonNegative(10),
  clickbait: tools.Int.nonNegative(5),
} satisfies Sources.Services.SourceClickbaitCounts;

export const sourceClickbaitCountsAssessedBelowThreshold = {
  assessed: tools.Int.nonNegative(9),
  clickbait: tools.Int.nonNegative(9),
} satisfies Sources.Services.SourceClickbaitCounts;

export const sourceClickbaitCountsShareBelowThreshold = {
  assessed: tools.Int.nonNegative(200),
  clickbait: tools.Int.nonNegative(99),
} satisfies Sources.Services.SourceClickbaitCounts;

export const sourceClickbaitCountsEmpty = {
  assessed: tools.Int.nonNegative(0),
  clickbait: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceClickbaitCounts;

export const sourceAlarmClickbaitHeavy = {
  kind: Sources.VO.SourceAlarmKindEnum.clickbait_heavy,
  clickbait: tools.Int.nonNegative(8),
  assessed: tools.Int.nonNegative(12),
  window: tools.Int.positive(90),
} satisfies Sources.Services.SourceAlarmClickbaitHeavy;

export const sourceUrlParts = {
  full: sourceUrl,
  host: v.parse(Sources.VO.SourceHost, "example.com"),
  path: "/feed.xml",
  initial: "E",
} satisfies Sources.Services.SourceUrlPartsType;

export const sourceUrlWithWwwParts = {
  full: sourceUrlWithWww,
  host: v.parse(Sources.VO.SourceHost, "example.com"),
  path: "/feed.xml?format=atom",
  initial: "E",
} satisfies Sources.Services.SourceUrlPartsType;

export const sourceUrlRoot = v.parse(Sources.VO.SourceUrl, "https://blog.www.example.com");

export const sourceUrlRootParts = {
  full: sourceUrlRoot,
  host: v.parse(Sources.VO.SourceHost, "blog.www.example.com"),
  path: "/",
  initial: "B",
} satisfies Sources.Services.SourceUrlPartsType;

export const sourceRecent = {
  none: tools.Int.nonNegative(0),
  single: tools.Int.nonNegative(1),
  belowWeekly: tools.Int.nonNegative(4),
  weekly: tools.Int.nonNegative(5),
  belowFewWeekly: tools.Int.nonNegative(8),
  fewWeekly: tools.Int.nonNegative(9),
  belowDaily: tools.Int.nonNegative(29),
  daily: tools.Int.nonNegative(30),
  belowSeveralDaily: tools.Int.nonNegative(89),
  severalDaily: tools.Int.nonNegative(90),
};

export const sourceListItem = {
  id: sourceId,
  url: sourceUrlParts,
  title: sourceFeedTitle,
  revision: v.parse(tools.RevisionValue, 0),
  createdAt: T0.ms,
  quality: {
    value: tools.Int.nonNegative(50),
    kept: tools.Int.nonNegative(4),
    considered: tools.Int.nonNegative(8),
    window: tools.Int.positive(90),
  },
  cadence: {
    value: Sources.VO.SourceCadenceEnum.weekly,
    recent: tools.Int.nonNegative(8),
    window: tools.Int.positive(30),
  },
  clickbait: {
    value: tools.Int.nonNegative(25),
    clickbait: tools.Int.nonNegative(2),
    assessed: tools.Int.nonNegative(8),
    window: tools.Int.positive(90),
  },
  alarms: [],
  lastAddedAt: T0.ms,
} satisfies Sources.Queries.SourceListItem;

export const sourceCrawlWindowItem = {
  url: sourceFeedItemUrl,
  commentsUrl: sourceFeedItemCommentsUrl,
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemOldest = {
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(90)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemTooOld = {
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(90)).subtract(tools.Duration.Ms(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemEndOfToday = {
  url: sourceFeedItemUrl,
  publishedAt: tools.Day.fromTimestamp(T0).getEnd().ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemTomorrow = {
  url: sourceFeedItemUrl,
  publishedAt: tools.Day.fromTimestamp(T0).next().getStart().ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemUndated = { url: sourceFeedItemUrl } satisfies Sources.Ports.FeedItemType;

export const sourceLastAddedAt = T0.subtract(tools.Duration.Days(10)).ms;

export const sourceCrawlWindowItemWithinSlack = {
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(11)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemBeforeLastAdded = {
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(11)).subtract(tools.Duration.Ms(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const GenericSourceCrawlJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "SOURCE_CRAWL_JOB",
  revision: revision.value,
  payload: { sourceId },
} satisfies Sources.Jobs.SourceCrawlJobType;

const sourceOriginUrl = v.parse(Sources.VO.SourceUrl, "https://example.com");

export const GenericSourceFeedProbeJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "SOURCE_FEED_PROBE_JOB",
  revision: revision.value,
  payload: { url: sourceOriginUrl },
} satisfies Sources.Jobs.SourceFeedProbeJobType;

export const activeSource = {
  url: sourceUrl,
  userId,
  lastAddedAt: null,
} satisfies Sources.Queries.ActiveSource;

export const sourceCrawlWindowItemAnother = {
  url: sourceFeedItemAnotherUrl,
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemInvalidUrl = {
  url: "not a url",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlWindowItemInvalidCommentsUrl = {
  url: sourceFeedItemUrl,
  commentsUrl: "not a url",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const anotherSourceId = v.parse(Sources.VO.SourceId, "4f7e2a9c-1d3b-4c6e-8a5f-9b0c1d2e3f4a");

export const sourceCadences = new Map([
  [sourceId, Sources.VO.SourceCadenceEnum.occasional],
  [anotherSourceId, Sources.VO.SourceCadenceEnum.daily],
]);

export const rareSources = new Set([sourceId]);

export const sourceSuggestionHost = v.parse(Sources.VO.SourceHost, "example.com");

export const sourceSuggestionCandidate = {
  host: sourceSuggestionHost,
  indirect: tools.Int.nonNegative(5),
  read: tools.Int.nonNegative(2),
  considered: tools.Int.nonNegative(5),
  feedUrl: sourceUrl,
} satisfies Sources.Services.SourceSuggestionCandidate;

export const sourceSuggestionCandidateHigherReadShare = {
  host: v.parse(Sources.VO.SourceHost, "higher-read-share.example.com"),
  indirect: tools.Int.nonNegative(6),
  read: tools.Int.nonNegative(3),
  considered: tools.Int.nonNegative(5),
  feedUrl: sourceUrl,
} satisfies Sources.Services.SourceSuggestionCandidate;

export const sourceSuggestionCandidateMoreRead = {
  host: v.parse(Sources.VO.SourceHost, "more-read.example.com"),
  indirect: tools.Int.nonNegative(10),
  read: tools.Int.nonNegative(4),
  considered: tools.Int.nonNegative(10),
  feedUrl: sourceUrl,
} satisfies Sources.Services.SourceSuggestionCandidate;

export const sourceSuggestionCandidateFewIndirect = {
  ...sourceSuggestionCandidate,
  indirect: tools.Int.nonNegative(4),
  considered: tools.Int.nonNegative(4),
} satisfies Sources.Services.SourceSuggestionCandidate;

export const sourceSuggestionCandidateLowReadShare = {
  ...sourceSuggestionCandidate,
  indirect: tools.Int.nonNegative(6),
  considered: tools.Int.nonNegative(6),
} satisfies Sources.Services.SourceSuggestionCandidate;

export const sourceSuggestionCandidateNothingConsidered = {
  ...sourceSuggestionCandidate,
  read: tools.Int.nonNegative(0),
  considered: tools.Int.nonNegative(0),
} satisfies Sources.Services.SourceSuggestionCandidate;

export const sourceIndirectHost = v.parse(Sources.VO.SourceHost, "indirect.example.org");

const sourceUnreadHost = v.parse(Sources.VO.SourceHost, "unread.example.net");

const articleHostIndirect = v.parse(Articles.VO.ArticleHost, "indirect.example.org");

const articleHostUnread = v.parse(Articles.VO.ArticleHost, "unread.example.net");

export const sourceHosts = new Map([
  [sourceId, v.parse(Sources.VO.SourceHost, "example.com")],
  [anotherSourceId, v.parse(Sources.VO.SourceHost, "blog.another.example.com")],
]);

export const articleHostCounts = [
  {
    sourceId,
    host: v.parse(Articles.VO.ArticleHost, "example.com"),
    total: tools.Int.nonNegative(3),
    unread: tools.Int.nonNegative(1),
    read: tools.Int.nonNegative(1),
  },
  {
    sourceId,
    host: articleHostIndirect,
    total: tools.Int.nonNegative(1),
    unread: tools.Int.nonNegative(0),
    read: tools.Int.nonNegative(1),
  },
  {
    sourceId: anotherSourceId,
    host: v.parse(Articles.VO.ArticleHost, "blog.another.example.com"),
    total: tools.Int.nonNegative(2),
    unread: tools.Int.nonNegative(0),
    read: tools.Int.nonNegative(0),
  },
  {
    sourceId: anotherSourceId,
    host: articleHostIndirect,
    total: tools.Int.nonNegative(2),
    unread: tools.Int.nonNegative(0),
    read: tools.Int.nonNegative(1),
  },
  {
    sourceId: null,
    host: articleHostIndirect,
    total: tools.Int.nonNegative(2),
    unread: tools.Int.nonNegative(1),
    read: tools.Int.nonNegative(0),
  },
  {
    sourceId: null,
    host: articleHostUnread,
    total: tools.Int.nonNegative(1),
    unread: tools.Int.nonNegative(1),
    read: tools.Int.nonNegative(0),
  },
] satisfies Array<Articles.OHQ.ArticleHostCounts>;

export const sourceFeeds = new Map([[sourceIndirectHost, sourcePageAtomUrl]]);

export const sourceSuggestionCandidates = [
  {
    host: sourceIndirectHost,
    indirect: tools.Int.nonNegative(5),
    read: tools.Int.nonNegative(2),
    considered: tools.Int.nonNegative(4),
    feedUrl: sourcePageAtomUrl,
  },
  {
    host: sourceUnreadHost,
    indirect: tools.Int.nonNegative(1),
    read: tools.Int.nonNegative(0),
    considered: tools.Int.nonNegative(0),
    feedUrl: null,
  },
] satisfies Array<Sources.Services.SourceSuggestionCandidate>;

export const sourceSuggestionFacts = {
  sources: [
    { id: sourceId, url: sourceUrl },
    { id: anotherSourceId, url: v.parse(Sources.VO.SourceUrl, "https://blog.another.example.com/rss") },
  ],
  feeds: sourceFeeds,
  suggested: new Set(),
  pending: tools.Int.nonNegative(0),
} satisfies Sources.Queries.SourceSuggestionFacts;

export const sourceSuggestionFactsFollowed = {
  ...sourceSuggestionFacts,
  sources: [
    ...sourceSuggestionFacts.sources,
    {
      id: v.parse(Sources.VO.SourceId, "7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d"),
      url: v.parse(Sources.VO.SourceUrl, "https://indirect.example.org/feed"),
    },
  ],
} satisfies Sources.Queries.SourceSuggestionFacts;

export const sourceSuggestionFactsSuggested = {
  ...sourceSuggestionFacts,
  suggested: new Set([sourceIndirectHost]),
} satisfies Sources.Queries.SourceSuggestionFacts;

export const sourceSuggestionFactsFull = {
  ...sourceSuggestionFacts,
  pending: tools.Int.nonNegative(10),
} satisfies Sources.Queries.SourceSuggestionFacts;

export const sourceSuggestion = {
  host: sourceIndirectHost,
  read: tools.Int.nonNegative(2),
  considered: tools.Int.nonNegative(4),
  feedUrl: sourcePageAtomUrl,
} satisfies Sources.Queries.SourceSuggestion;

export const sourceSuggestionHigherReadShare = {
  host: sourceUnreadHost,
  read: tools.Int.nonNegative(3),
  considered: tools.Int.nonNegative(4),
  feedUrl: sourceUrl,
} satisfies Sources.Queries.SourceSuggestion;

export const sourceSuggestionFactsUnprobed = {
  ...sourceSuggestionFacts,
  feeds: new Map(),
} satisfies Sources.Queries.SourceSuggestionFacts;

export const articleHostCountsOverLimit = Array.from({ length: 11 }, (_, index) => ({
  sourceId: null,
  host: v.parse(Articles.VO.ArticleHost, `host-${index}.example.com`),
  total: tools.Int.nonNegative(5),
  unread: tools.Int.nonNegative(0),
  read: tools.Int.nonNegative(5),
})) satisfies Array<Articles.OHQ.ArticleHostCounts>;

export const sourceSuggestionFactsOverLimit = {
  ...sourceSuggestionFacts,
  feeds: new Map(
    articleHostCountsOverLimit.map((row) => [v.parse(Sources.VO.SourceHost, row.host), sourceUrl]),
  ),
} satisfies Sources.Queries.SourceSuggestionFacts;

export const sourceSuggestionFactsOverLimitAlmostFull = {
  ...sourceSuggestionFactsOverLimit,
  pending: tools.Int.nonNegative(9),
} satisfies Sources.Queries.SourceSuggestionFacts;
