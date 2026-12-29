import * as v from "valibot";
import type * as Ports from "+sources/ports";
import * as VO from "+sources/value-objects";
import type { FeedFormatStrategy, FeedFormatType } from "./feed-format.strategy";
import { FeedNodes } from "./feed-nodes";

const RssText = v.pipe(v.string(), v.trim());

const RssDocument = v.object({
  rss: v.object({
    channel: v.object({
      title: v.fallback(v.optional(RssText), undefined),
      item: v.optional(FeedNodes, []),
    }),
  }),
});

const RssItem = v.object({
  link: v.pipe(FeedNodes, v.array(RssText)),
  title: v.fallback(v.optional(RssText), undefined),
  comments: v.fallback(v.optional(RssText), undefined),
  pubDate: v.fallback(v.optional(VO.FeedItemPublishedAt), undefined),
});

export class FeedFormatRssStrategy implements FeedFormatStrategy {
  read(document: unknown): FeedFormatType | null {
    const rss = v.safeParse(RssDocument, document);

    if (!rss.success) return null;

    return {
      title: rss.output.rss.channel.title,
      items: rss.output.rss.channel.item.flatMap((item) => this.item(item)),
    };
  }

  private item(input: unknown): Array<Ports.FeedItemType> {
    const item = v.safeParse(RssItem, input);

    if (!(item.success && item.output.link[0])) return [];

    return [
      {
        url: item.output.link[0],
        title: item.output.title,
        commentsUrl: item.output.comments,
        publishedAt: item.output.pubDate,
      },
    ];
  }
}
