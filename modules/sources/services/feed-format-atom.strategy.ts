import * as v from "valibot";
import type * as Ports from "+sources/ports";
import * as VO from "+sources/value-objects";
import type { FeedFormatStrategy } from "./feed-format.strategy";

// Stryker disable next-line ArrayDeclaration: non-object entries are dropped by AtomEntry, so the default is unobservable
const AtomDocument = v.object({ feed: v.object({ entry: v.optional(v.array(v.unknown()), []) }) });

const AtomEntry = v.object({
  link: v.array(v.object({ href: v.string(), rel: v.optional(v.string()) })),
  published: v.fallback(v.optional(VO.FeedItemPublishedAt), undefined),
  updated: v.fallback(v.optional(VO.FeedItemPublishedAt), undefined),
});

export class FeedFormatAtomStrategy implements FeedFormatStrategy {
  read(document: unknown): ReadonlyArray<Ports.FeedItemType> | null {
    const atom = v.safeParse(AtomDocument, document);

    if (!atom.success) return null;

    return atom.output.feed.entry.flatMap((entry) => this.entry(entry));
  }

  private entry(input: unknown): Array<Ports.FeedItemType> {
    const entry = v.safeParse(AtomEntry, input);

    if (!entry.success) return [];

    const link = entry.output.link.find((link) => link.rel === undefined || link.rel === "alternate");

    if (!link) return [];

    return [{ url: link.href, publishedAt: entry.output.published ?? entry.output.updated }];
  }
}
