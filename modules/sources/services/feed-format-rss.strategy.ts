import * as v from "valibot";
import type * as Ports from "+sources/ports";
import * as VO from "+sources/value-objects";
import type { FeedFormatStrategy } from "./feed-format.strategy";

const RssDocument = v.object({
  rss: v.object({
    channel: v.object({
      title: v.fallback(v.optional(VO.SourceTitle), undefined),
      // Stryker disable next-line ArrayDeclaration: non-object items are dropped by RssItem, so the default is unobservable
      item: v.optional(v.array(v.unknown()), []),
    }),
  }),
});

const RssItem = v.object({
  link: v.array(v.string()),
  title: v.fallback(v.optional(v.string()), undefined),
  comments: v.fallback(v.optional(v.string()), undefined),
  pubDate: v.fallback(v.optional(VO.FeedItemPublishedAt), undefined),
});

export class FeedFormatRssStrategy implements FeedFormatStrategy {
  read(document: unknown): Ports.FeedType | null {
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
