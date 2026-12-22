import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Sources from "+sources";
import { SourceIconPath } from "+infra/adapters/sources/source-icon-path";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, revision, T0 } from "./shared";

export const sourceId = v.parse(Sources.VO.SourceId, "8c2d4f1a-6b3e-4a7c-9d5f-1e2a3b4c5d6e");

const sourceStream = v.parse(bg.EventStream, `source_${sourceId}`);

export const sourceUrl = v.parse(Sources.VO.SourceUrlValue, "https://example.com/feed.xml");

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

export const sourceFeedItemTitle = "Autumn cat walks";

export const sourceFeedItemAnotherTitle = "Winter";

export const sourceFeedItemCommentsUrl = "https://news.example.com/item?id=1";

export const sourceFeedItemPublishedAt = v.parse(tools.TimestampValue, 1727776800000);

export const sourceFeedItemUpdatedAt = v.parse(tools.TimestampValue, 1727863200000);

export const sourceFeedRss = `<?xml version="1.0"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Example</title><link>https://example.com</link><atom:link href="${sourceUrl}" rel="self"/><item><title>${sourceFeedItemTitle}</title><link>${sourceFeedItemUrl}</link><comments>${sourceFeedItemCommentsUrl}</comments><pubDate>Tue, 01 Oct 2024 10:00:00 GMT</pubDate></item><item><title>${sourceFeedItemAnotherTitle}</title><link> ${sourceFeedItemAnotherUrl} </link></item></channel></rss>`;

export const sourceFeedAtom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Example</title><link href="https://example.com/"/><entry><title>${sourceFeedItemTitle}</title><link rel="replies" href="${sourceFeedItemUrl}#comments"/><link rel="alternate" href="${sourceFeedItemUrl}"/><published>2024-10-01T10:00:00Z</published><updated>2024-10-02T10:00:00Z</updated></entry><entry><title type="html">${sourceFeedItemAnotherTitle}</title><link href="${sourceFeedItemAnotherUrl}"/><updated>2024-10-02T10:00:00Z</updated></entry></feed>`;

export const sourceFeedTitleEncoded = v.parse(Sources.VO.SourceTitle, "Example's </> blog");

export const sourceFeedRssEncodedTitle = `<?xml version="1.0"?><rss version="2.0"><channel><title>Example&#39;s &lt;&#x2F;&gt; blog</title></channel></rss>`;

export const sourceFeedRssUndeclaredEntity = `<?xml version="1.0"?><rss version="2.0"><channel><title>Example&nbsp;blog</title></channel></rss>`;

export const sourceFeedRssDocument = {
  rss: {
    channel: {
      title: "Example",
      item: [
        {
          title: sourceFeedItemTitle,
          link: [sourceFeedItemUrl],
          comments: sourceFeedItemCommentsUrl,
          pubDate: "Tue, 01 Oct 2024 10:00:00 GMT",
        },
        { title: sourceFeedItemAnotherTitle, link: [sourceFeedItemAnotherUrl] },
      ],
    },
  },
};

export const sourceFeedRssDocumentSingleItem = {
  rss: {
    channel: {
      title: "Example",
      item: {
        title: `\n  ${sourceFeedItemTitle}\n`,
        link: `\n  ${sourceFeedItemUrl}\n`,
        comments: `\n  ${sourceFeedItemCommentsUrl}\n`,
        pubDate: "\n  Tue, 01 Oct 2024 10:00:00 GMT\n",
      },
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
        { title: "Link with attributes", link: [{ "@href": sourceFeedItemAnotherUrl }] },
        { link: [sourceFeedItemUrl], comments: { "@href": sourceFeedItemCommentsUrl }, pubDate: "yesterday" },
      ],
    },
  },
};

export const sourceFeedRssDocumentInvalidItemTitle = {
  rss: { channel: { title: "Example", item: [{ title: { "#text": "" }, link: [sourceFeedItemUrl] }] } },
};

export const sourceFeedRssDocumentEmpty = { rss: { channel: { title: "Example" } } };

export const sourceFeedRssDocumentUntitled = { rss: { channel: {} } };

export const sourceFeedRssDocumentInvalidTitle = { rss: { channel: { title: "" } } };

export const sourceFeedAtomDocument = {
  feed: {
    title: "Example",
    entry: [
      {
        title: sourceFeedItemTitle,
        link: [
          { "@rel": "replies", "@href": `${sourceFeedItemUrl}#comments` },
          { "@rel": "alternate", "@href": sourceFeedItemUrl },
        ],
        published: "2024-10-01T10:00:00Z",
        updated: "2024-10-02T10:00:00Z",
      },
      {
        title: { "#text": sourceFeedItemAnotherTitle, "@type": "html" },
        link: [{ "@href": sourceFeedItemAnotherUrl }],
        updated: "2024-10-02T10:00:00Z",
      },
    ],
  },
};

export const sourceFeedAtomDocumentSingleEntry = {
  feed: {
    title: "Example",
    entry: {
      title: `\n  ${sourceFeedItemTitle}\n`,
      link: { "@rel": " alternate ", "@href": ` ${sourceFeedItemUrl} ` },
      published: "\n  2024-10-01T10:00:00Z\n",
    },
  },
};

export const sourceFeedAtomDocumentInvalidEntries = {
  feed: {
    title: "Example",
    entry: [
      { title: "No link" },
      { link: [{ "@rel": "replies", "@href": `${sourceFeedItemUrl}#comments` }] },
      { link: [{ "@href": sourceFeedItemUrl }], published: "yesterday" },
    ],
  },
};

export const sourceFeedAtomDocumentInvalidEntryTitle = {
  feed: { title: "Example", entry: [{ title: { "@type": "html" }, link: [{ "@href": sourceFeedItemUrl }] }] },
};

export const sourceFeedAtomDocumentEmpty = { feed: { title: "Example" } };

export const sourceFeedAtomDocumentHtmlTitle = { feed: { title: { "#text": "Example", "@type": "html" } } };

export const sourceFeedAtomDocumentUntitled = { feed: {} };

export const sourceFeedAtomDocumentInvalidTitle = { feed: { title: "" } };

export const sourceFeedHtmlDocument = { html: { head: { title: "Example" }, body: "" } };

export const sourceFeedHtml = "<html><head><title>Example</title></head><body></body></html>";

export const sourceFeedMalformed = "not xml <<<";

export const sourceFeedEtag = '"5f2a-1727776800"';

export const sourceFeedLastModified = "Tue, 01 Oct 2024 10:00:00 GMT";

export const sourcePageUrl = v.parse(Sources.VO.SourceUrlValue, "https://example.com/blog");

export const sourcePageAtomUrl = v.parse(Sources.VO.SourceUrlValue, "https://example.com/atom.xml");

export const sourcePageHtml = `<html><head><link rel="stylesheet" href="/style.css"><link rel="alternate" hreflang="pl" href="https://example.com/pl"><link rel="alternate" type="application/rss+xml" href="${sourceUrl}"><link rel="alternate" type="application/atom+xml" href="/atom.xml"></head><body></body></html>`;

export const sourcePageHtmlInvalidHref = `<html><head><link rel="alternate" type="application/rss+xml" href="http://["><link rel="alternate" type="application/rss+xml" href=""><link rel="alternate" type="application/atom+xml" href="/atom.xml"></head></html>`;

export const sourcePageHtmlEncodedHref = `<html><head><link rel="alternate" type="application/atom+xml" href="/atom.xml?format=atom&amp;tag=news"></head></html>`;

export const sourcePageAtomUrlWithQuery = v.parse(
  Sources.VO.SourceUrlValue,
  "https://example.com/atom.xml?format=atom&tag=news",
);

export const sourcePageHtmlWithoutLinks = "<html><head><title>Example</title></head><body></body></html>";

export const sourceIconUrl = v.parse(Sources.VO.SourceIconUrl, "https://example.com/icon.png");

export const sourceIconFaviconUrl = v.parse(Sources.VO.SourceIconUrl, "https://example.com/favicon.ico");

export const sourceIconSiteUrl = v.parse(Sources.VO.SourceUrlValue, "https://example.com");

export const sourceIconPngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export const sourceIconFile = { bytes: sourceIconPngBytes, contentType: tools.Mimes.png.mime };

export const storedSourceIcon = {
  bytes: sourceIconPngBytes,
  contentType: "image/png",
} satisfies Sources.Queries.StoredSourceIcon;

export const sourceIconIcoBytes = new Uint8Array([0x00, 0x00, 0x01, 0x00]);

export const sourceIconJpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);

export const sourceIconSvgBytes = new TextEncoder().encode("<svg/>");

export const sourceIconFileAtMaxSize = {
  bytes: new Uint8Array(262144),
  contentType: tools.Mimes.png.mime,
};

export const sourceIconFileOverMaxSize = {
  bytes: new Uint8Array(262145),
  contentType: tools.Mimes.png.mime,
};

export const sourceIconFileOutsideAllowlist = {
  bytes: sourceIconPngBytes,
  contentType: tools.Mimes.pdf.mime,
};

export const sourceIconFileUndetected = { bytes: sourceIconPngBytes, contentType: null };

export const sourceIconPdf = "%PDF-1.7";

export const sourceIconWebp = new Blob(["RIFF", new Uint8Array(4), "WEBP"]);

export const sourceIconHtml = "<!DOCTYPE html><svg/>";

export const sourceIconLinksInvalid = {
  icons: ["data:image/png;base64,AAAA", "file:///etc/passwd", "not a url"],
  appleTouchIcons: [`https://example.com/${"a".repeat(300)}`],
};

export const sourceIconLinksEmpty = { icons: [], appleTouchIcons: [] };

export const sourceIconLinksIcon = { icons: [sourceIconUrl], appleTouchIcons: [] };

export const sourceIconPageHtml = `<html><head><link rel="apple-touch-icon" href="/apple.png"><link rel="stylesheet" href="/style.css"><link rel="icon" type="image/png" href="/icon.png"><link rel="mask-icon" href="/mask.svg"><link rel="shortcut icon" href="https://cdn.example.com/favicon.ico"></head></html>`;

export const sourceIconPageLinks = {
  icons: [sourceIconUrl, v.parse(Sources.VO.SourceIconUrl, "https://cdn.example.com/favicon.ico")],
  appleTouchIcons: [v.parse(Sources.VO.SourceIconUrl, "https://example.com/apple.png")],
};

export const sourceIconPageHtmlUppercaseRel = `<html><head><link rel="SHORTCUT ICON" href="/icon.png"></head></html>`;

export const sourceIconPageHtmlInvalidHref = `<html><head><link rel="icon" href="http://["><link rel="icon" href=""><link rel="icon" href="/icon.png"></head></html>`;

export const sourceIconPageHtmlEncodedHref = `<html><head><link rel="icon" href="/icon.png?v=1&amp;s=32"></head></html>`;

export const sourceIconLinksIconWithQuery = {
  icons: [v.parse(Sources.VO.SourceIconUrl, "https://example.com/icon.png?v=1&s=32")],
  appleTouchIcons: [],
};

export const sourcePageDiscoveredLinks = [sourceUrl, sourcePageAtomUrl];

export const sourcePageDiscoveredLinksInvalid = ["not a url", `https://example.com/${"a".repeat(300)}`];

export const sourceYoutubeChannelUrl = v.parse(
  Sources.VO.SourceUrlValue,
  "https://www.youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeChannelVideosUrl = v.parse(
  Sources.VO.SourceUrlValue,
  "https://www.youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA/videos",
);

export const sourceYoutubeChannelUrlWithoutWww = v.parse(
  Sources.VO.SourceUrlValue,
  "https://youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeChannelUrlInvalidId = v.parse(
  Sources.VO.SourceUrlValue,
  "https://www.youtube.com/channel/UCHnyfMqiRRG1u-2MsSQLbXAx",
);

export const sourceYoutubeChannelUrlOtherHost = v.parse(
  Sources.VO.SourceUrlValue,
  "https://example.com/channel/UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeHandleUrl = v.parse(
  Sources.VO.SourceUrlValue,
  "https://www.youtube.com/@veritasium",
);

export const sourceYoutubeFeedUrl = v.parse(
  Sources.VO.SourceUrlValue,
  "https://www.youtube.com/feeds/videos.xml?channel_id=UCHnyfMqiRRG1u-2MsSQLbXA",
);

export const sourceYoutubeVideoUrl = v.parse(
  Sources.VO.SourceUrlValue,
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
);

export const sourceYoutubeOembed = { title: "Video", author_url: sourceYoutubeHandleUrl };

export const sourceYoutubeOembedInvalid = { title: "Video" };

export const sourceYoutubeChannelHtml = `<html><head><link rel="alternate" type="application/rss+xml" title="RSS" href="${sourceYoutubeFeedUrl}"></head><body></body></html>`;

export const sourcePageRssUrl = v.parse(Sources.VO.SourceUrlValue, "https://example.com/rss");

const sourcePageRssXmlUrl = v.parse(Sources.VO.SourceUrlValue, "https://example.com/rss.xml");

export const sourcePageCandidates = [
  sourcePageUrl,
  sourceUrl,
  sourcePageAtomUrl,
  sourcePageRssUrl,
  sourcePageRssXmlUrl,
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/feed"),
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/index.xml"),
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/feeds.xml"),
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/blog/rss.xml"),
];

export const sourcePageCandidatesWithoutDiscovered = [
  sourcePageUrl,
  sourcePageRssUrl,
  sourcePageRssXmlUrl,
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/feed"),
  sourceUrl,
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/index.xml"),
  sourcePageAtomUrl,
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/feeds.xml"),
  v.parse(Sources.VO.SourceUrlValue, "https://example.com/blog/rss.xml"),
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
} satisfies Sources.VO.SourceUrlPartsType;

export const sourceUrlWithWww = v.parse(
  Sources.VO.SourceUrlValue,
  "https://www.example.com/feed.xml?format=atom",
);

export const sourceUrlWithWwwParts = {
  full: sourceUrlWithWww,
  host: v.parse(Sources.VO.SourceHost, "example.com"),
  path: "/feed.xml?format=atom",
  initial: "E",
} satisfies Sources.VO.SourceUrlPartsType;

export const sourceUrlRoot = v.parse(Sources.VO.SourceUrlValue, "https://blog.www.example.com");

export const sourceUrlRootParts = {
  full: sourceUrlRoot,
  host: v.parse(Sources.VO.SourceHost, "blog.www.example.com"),
  path: "/",
  initial: "B",
} satisfies Sources.VO.SourceUrlPartsType;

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
  aboveSeveralDaily: tools.Int.nonNegative(91),
};

export const sourceListItem = {
  id: sourceId,
  url: sourceUrlParts,
  title: sourceFeedTitle,
  iconUrl: SourceIconPath.of(sourceId, "image/png"),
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

export const sourceCrawlItem = {
  url: sourceFeedItemUrl,
  commentsUrl: sourceFeedItemCommentsUrl,
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemTitled = {
  url: sourceFeedItemUrl,
  title: sourceFeedItemTitle,
  commentsUrl: sourceFeedItemCommentsUrl,
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemInvalidTitle = {
  url: sourceFeedItemUrl,
  title: " ",
  commentsUrl: sourceFeedItemCommentsUrl,
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemOldest = {
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(90)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemTooOld = {
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(90)).subtract(tools.Duration.Ms(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemEndOfToday = {
  url: sourceFeedItemUrl,
  publishedAt: tools.Day.fromTimestamp(T0).getEnd().ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemTomorrow = {
  url: sourceFeedItemUrl,
  publishedAt: tools.Day.fromTimestamp(T0).next().getStart().ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemUndated = { url: sourceFeedItemUrl } satisfies Sources.Ports.FeedItemType;

export const sourceLastAddedAt = T0.subtract(tools.Duration.Days(10)).ms;

export const sourceLastAddedAtLongAgo = T0.subtract(tools.Duration.Days(200)).ms;

export const sourceCrawlItemsOverLimit = Array.from({ length: 21 }, (_, index) => ({
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days((20 - index) * 30)).ms,
})) satisfies ReadonlyArray<Sources.Ports.FeedItemType>;

export const sourceCrawlItemsOverLimitNewest = Array.from({ length: 20 }, (_, index) => ({
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(index * 30)).ms,
})) satisfies ReadonlyArray<Sources.Ports.FeedItemType>;

export const sourceCrawlItemWithinSlack = {
  url: sourceFeedItemUrl,
  publishedAt: T0.subtract(tools.Duration.Days(11)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemBeforeLastAdded = {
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

const sourceOriginUrl = v.parse(Sources.VO.SourceUrlValue, "https://example.com");

export const GenericSourceFeedProbeJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "SOURCE_FEED_PROBE_JOB",
  revision: revision.value,
  payload: { url: sourceOriginUrl },
} satisfies Sources.Jobs.SourceFeedProbeJobType;

export const GenericSourceIconCheckJob = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  name: "SOURCE_ICON_CHECK_JOB",
  revision: revision.value,
  payload: { sourceId },
} satisfies Sources.Jobs.SourceIconCheckJobType;

export const activeSource = {
  url: sourceUrl,
  userId,
  lastAddedAt: null,
} satisfies Sources.Queries.ActiveSource;

export const activeSourceCrawled = {
  ...activeSource,
  lastAddedAt: sourceLastAddedAt,
} satisfies Sources.Queries.ActiveSource;

export const sourceCrawlItemAnother = {
  url: sourceFeedItemAnotherUrl,
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemInvalidUrl = {
  url: "not a url",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemYoutubeVideo = {
  url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemYoutubeShort = {
  url: "https://www.youtube.com/shorts/dQw4w9WgXcQ",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemYoutubeShortWithoutWww = {
  url: "https://youtube.com/shorts/dQw4w9WgXcQ",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemNonYoutubeShort = {
  url: "https://example.com/shorts/dQw4w9WgXcQ",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemYoutubeShortEmbedded = {
  url: "https://example.com/redirect?url=https://youtube.com/shorts/dQw4w9WgXcQ",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemInvalidCommentsUrl = {
  url: sourceFeedItemUrl,
  commentsUrl: "not a url",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const sourceCrawlItemDataCommentsUrl = {
  url: sourceFeedItemUrl,
  commentsUrl: "data:text/html,<p></p>",
  publishedAt: T0.subtract(tools.Duration.Days(1)).ms,
} satisfies Sources.Ports.FeedItemType;

export const anotherSourceId = v.parse(Sources.VO.SourceId, "4f7e2a9c-1d3b-4c6e-8a5f-9b0c1d2e3f4a");

export const sourceCadences = new Map([
  [sourceId, Sources.VO.SourceCadenceEnum.occasional],
  [anotherSourceId, Sources.VO.SourceCadenceEnum.daily],
]);

export const rareSources = new Set([sourceId]);
