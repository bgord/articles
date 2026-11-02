import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { FeedReaderFastXmlParserAdapter } from "./feed-reader-fast-xml-parser.adapter";
import { FeedReaderNoopAdapter } from "./feed-reader-noop.adapter";
import { WebPageFetcherWithConditionalCacheAdapter } from "./web-page-fetcher-with-conditional-cache.adapter";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export function createFeedReader(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.FeedReaderPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new FeedReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new FeedReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new FeedReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new WebPageFetcherWithConditionalCacheAdapter({ inner: deps.WebPageFetcher }),
    }),
  }[Env.type];
}
