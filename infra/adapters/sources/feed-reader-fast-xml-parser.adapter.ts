import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { XMLParser } from "fast-xml-parser";
import * as v from "valibot";
import * as Sources from "+sources";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

const RssDocument = v.object({
  rss: v.object({ channel: v.object({ item: v.optional(v.array(v.unknown()), []) }) }),
});

const RssItem = v.object({ link: v.array(v.string()), pubDate: v.optional(v.string()) });

const AtomDocument = v.object({ feed: v.object({ entry: v.optional(v.array(v.unknown()), []) }) });

const AtomEntry = v.object({
  link: v.array(v.object({ href: v.string(), rel: v.optional(v.string()) })),
  published: v.optional(v.string()),
  updated: v.optional(v.string()),
});

export class FeedReaderFastXmlParserAdapter implements Sources.Ports.FeedReaderPort {
  static readonly TIMEOUT = tools.Duration.Seconds(5);

  private readonly parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    parseTagValue: false,
    isArray: (name) => ["item", "entry", "link"].includes(name),
  });

  constructor(private readonly deps: Dependencies) {}

  async read(url: Sources.VO.SourceUrlType): Promise<ReadonlyArray<Sources.Ports.FeedItemType>> {
    const document = this.parse(await this.fetch(url));

    const rss = v.safeParse(RssDocument, document);

    if (rss.success) return rss.output.rss.channel.item.flatMap((item) => this.rssItem(item));

    const atom = v.safeParse(AtomDocument, document);

    if (atom.success) return atom.output.feed.entry.flatMap((entry) => this.atomEntry(entry));

    throw new Error(Sources.Ports.FeedReaderError.Unreadable);
  }

  private async fetch(url: Sources.VO.SourceUrlType): Promise<string> {
    try {
      const response = await this.deps.TimeoutRunner.run(fetch(url), FeedReaderFastXmlParserAdapter.TIMEOUT);

      if (!response.ok) throw new Error(Sources.Ports.FeedReaderError.Unreadable);

      return await response.text();
    } catch {
      throw new Error(Sources.Ports.FeedReaderError.Unreadable);
    }
  }

  private parse(xml: string): unknown {
    try {
      return this.parser.parse(xml);
    } catch {
      throw new Error(Sources.Ports.FeedReaderError.Unreadable);
    }
  }

  private rssItem(input: unknown): Array<Sources.Ports.FeedItemType> {
    const item = v.safeParse(RssItem, input);

    if (!item.success || !item.output.link[0]) return [];

    return [{ url: item.output.link[0], publishedAt: this.date(item.output.pubDate) }];
  }

  private atomEntry(input: unknown): Array<Sources.Ports.FeedItemType> {
    const entry = v.safeParse(AtomEntry, input);

    if (!entry.success) return [];

    const link = entry.output.link.find((link) => link.rel === undefined || link.rel === "alternate");

    if (!link) return [];

    return [{ url: link.href, publishedAt: this.date(entry.output.published ?? entry.output.updated) }];
  }

  private date(value: string | undefined): tools.TimestampValueType | undefined {
    if (value === undefined) return undefined;

    const result = v.safeParse(tools.TimestampValue, Date.parse(value));

    return result.success ? result.output : undefined;
  }
}
