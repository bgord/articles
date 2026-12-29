import type * as bg from "@bgord/bun";
import { parseHTML } from "linkedom";
import * as Articles from "+articles";
import * as Sources from "+sources";
import { SourceTitleMax } from "+sources/value-objects/source-title.validation";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export class FeedReaderBunXmlAdapter implements Sources.Ports.FeedReaderPort {
  private readonly formats: ReadonlyArray<Sources.Services.FeedFormatStrategy> = [
    new Sources.Services.FeedFormatRssStrategy(),
    new Sources.Services.FeedFormatAtomStrategy(),
  ];

  constructor(private readonly deps: Dependencies) {}

  async read(url: Sources.VO.SourceUrlValueType): Promise<Sources.Ports.FeedType> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch((error: unknown) => {
      throw new Error(Sources.Ports.FeedReaderError.Unreadable, { cause: error });
    });

    if (!response.ok) {
      throw new Error(Sources.Ports.FeedReaderError.Unreadable, { cause: `HTTP ${response.status}` });
    }

    let document: unknown;

    try {
      document = Bun.XML.parse(await response.text());
    } catch (error) {
      throw new Error(Sources.Ports.FeedReaderError.Unreadable, { cause: error });
    }

    for (const format of this.formats) {
      const feed = format.read(document);

      if (!feed) continue;

      return {
        title: Articles.Services.TextClip.to(Sources.VO.SourceTitle, this.decode(feed.title), SourceTitleMax),
        items: feed.items.map((item) => ({ ...item, title: this.decode(item.title) })),
      };
    }

    throw new Error(Sources.Ports.FeedReaderError.Unreadable, { cause: "Unknown feed format" });
  }

  // Feeds often encode titles as HTML inside XML, a literal "<" must not start a tag
  private decode(title: string | undefined): string | undefined {
    if (title === undefined) return undefined;

    const { document } = parseHTML(`<p>${title.replaceAll("<", "&lt;")}</p>`);

    return document.querySelector("p")?.textContent ?? undefined;
  }
}
