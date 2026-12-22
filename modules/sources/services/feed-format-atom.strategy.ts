import * as v from "valibot";
import type * as Ports from "+sources/ports";
import * as VO from "+sources/value-objects";
import type { FeedFormatStrategy } from "./feed-format.strategy";
import { FeedNodes } from "./feed-nodes";

const AtomText = v.pipe(v.string(), v.trim());

const AtomTitle = v.union([
  AtomText,
  v.pipe(
    v.object({ "#text": AtomText }),
    v.transform((title) => title["#text"]),
  ),
]);

const AtomDocument = v.object({
  feed: v.object({
    title: v.fallback(v.optional(v.pipe(AtomTitle, VO.SourceTitle)), undefined),
    entry: v.optional(FeedNodes, []),
  }),
});

const AtomEntry = v.object({
  link: v.pipe(FeedNodes, v.array(v.object({ "@href": AtomText, "@rel": v.optional(AtomText) }))),
  title: v.fallback(v.optional(AtomTitle), undefined),
  published: v.fallback(v.optional(VO.FeedItemPublishedAt), undefined),
  updated: v.fallback(v.optional(VO.FeedItemPublishedAt), undefined),
});

export class FeedFormatAtomStrategy implements FeedFormatStrategy {
  read(document: unknown): Ports.FeedType | null {
    const atom = v.safeParse(AtomDocument, document);

    if (!atom.success) return null;

    return {
      title: atom.output.feed.title,
      items: atom.output.feed.entry.flatMap((entry) => this.entry(entry)),
    };
  }

  private entry(input: unknown): Array<Ports.FeedItemType> {
    const entry = v.safeParse(AtomEntry, input);

    if (!entry.success) return [];

    const link = entry.output.link.find((link) => link["@rel"] === undefined || link["@rel"] === "alternate");

    if (!link) return [];

    return [
      {
        url: link["@href"],
        title: entry.output.title,
        publishedAt: entry.output.published ?? entry.output.updated,
      },
    ];
  }
}
