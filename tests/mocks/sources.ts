// cspell:disable
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Sources from "+sources";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, T0 } from "./shared";

export const sourceId = v.parse(Sources.VO.SourceId, "8c2d4f1a-6b3e-4a7c-9d5f-1e2a3b4c5d6e");

const sourceStream = v.parse(bg.EventStream, `source_${sourceId}`);

export const sourceUrl = v.parse(Sources.VO.SourceUrl, "https://example.com/feed.xml");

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

export const sourceFeedItemUrl = "https://example.com/autumn-comfort-cat-photos";

export const sourceFeedItemAnotherUrl = "https://example.com/winter-comfort-cat-photos";

export const sourceFeedItemPublishedAt = v.parse(tools.TimestampValue, 1727776800000);

export const sourceFeedItemUpdatedAt = v.parse(tools.TimestampValue, 1727863200000);

export const sourceFeedRss = `<?xml version="1.0"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Example</title><link>https://example.com</link><atom:link href="${sourceUrl}" rel="self"/><item><title>Autumn</title><link>${sourceFeedItemUrl}</link><pubDate>Tue, 01 Oct 2024 10:00:00 GMT</pubDate></item><item><title>Winter</title><link> ${sourceFeedItemAnotherUrl} </link></item></channel></rss>`;

export const sourceFeedRssInvalidItems = `<?xml version="1.0"?><rss version="2.0"><channel><title>Example</title><item><title>No link</title></item><item><link>${sourceFeedItemUrl}</link><pubDate>yesterday</pubDate></item></channel></rss>`;

export const sourceFeedRssEmpty = `<?xml version="1.0"?><rss version="2.0"><channel><title>Example</title></channel></rss>`;

export const sourceFeedAtom = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Example</title><link href="https://example.com/"/><entry><link rel="replies" href="${sourceFeedItemUrl}#comments"/><link rel="alternate" href="${sourceFeedItemUrl}"/><published>2024-10-01T10:00:00Z</published><updated>2024-10-02T10:00:00Z</updated></entry><entry><link href="${sourceFeedItemAnotherUrl}"/><updated>2024-10-02T10:00:00Z</updated></entry></feed>`;

export const sourceFeedAtomInvalidEntries = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Example</title><entry><title>No link</title></entry><entry><link rel="replies" href="${sourceFeedItemUrl}#comments"/></entry><entry><link href="${sourceFeedItemUrl}"/></entry></feed>`;

export const sourceFeedHtml = "<html><head><title>Example</title></head><body></body></html>";

export const sourceFeedMalformed = "not xml <<<";
