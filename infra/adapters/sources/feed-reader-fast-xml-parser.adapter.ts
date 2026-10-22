import { XMLParser } from "fast-xml-parser";
import * as Sources from "+sources";
import type * as System from "+system";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export class FeedReaderFastXmlParserAdapter implements Sources.Ports.FeedReaderPort {
  private readonly formats: ReadonlyArray<Sources.Services.FeedFormatStrategy> = [
    new Sources.Services.FeedFormatRssStrategy(),
    new Sources.Services.FeedFormatAtomStrategy(),
  ];

  private readonly parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    parseTagValue: false,
    isArray: (name) => ["item", "entry", "link"].includes(name),
  });

  constructor(private readonly deps: Dependencies) {}

  async read(url: Sources.VO.SourceUrlType): Promise<ReadonlyArray<Sources.Ports.FeedItemType>> {
    const response = await this.deps.WebPageFetcher.fetch(url).catch(() => null);

    if (!response?.ok) throw new Error(Sources.Ports.FeedReaderError.Unreadable);

    const document = await this.parse(response);

    for (const format of this.formats) {
      const items = format.read(document);

      if (items) return items;
    }

    throw new Error(Sources.Ports.FeedReaderError.Unreadable);
  }

  private async parse(response: Response): Promise<unknown> {
    try {
      return this.parser.parse(await response.text());
    } catch {
      throw new Error(Sources.Ports.FeedReaderError.Unreadable);
    }
  }
}
