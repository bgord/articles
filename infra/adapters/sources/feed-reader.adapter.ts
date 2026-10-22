import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import type * as System from "+system";
import { FeedReaderFastXmlParserAdapter } from "./feed-reader-fast-xml-parser.adapter";
import { FeedReaderNoopAdapter } from "./feed-reader-noop.adapter";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export function createFeedReader(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.FeedReaderPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new FeedReaderFastXmlParserAdapter(deps),
    [bg.NodeEnvironmentEnum.test]: new FeedReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new FeedReaderFastXmlParserAdapter(deps),
    [bg.NodeEnvironmentEnum.production]: new FeedReaderFastXmlParserAdapter(deps),
  }[Env.type];
}
