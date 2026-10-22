import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { XMLParser } from "fast-xml-parser";
import * as Sources from "+sources";

type Dependencies = { TimeoutRunner: bg.TimeoutRunnerPort };

export class FeedReaderFastXmlParserAdapter implements Sources.Ports.FeedReaderPort {
  static readonly TIMEOUT = tools.Duration.Seconds(5);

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
    const document = this.parse(await this.fetch(url));

    for (const format of this.formats) {
      const items = format.read(document);

      if (items) return items;
    }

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
}
