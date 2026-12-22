import type * as bg from "@bgord/bun";
import * as Sources from "+sources";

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

      if (feed) return feed;
    }

    throw new Error(Sources.Ports.FeedReaderError.Unreadable, { cause: "Unknown feed format" });
  }
}
