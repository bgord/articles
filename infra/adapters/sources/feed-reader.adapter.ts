import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Sources from "+sources";
import { createWebPageFetcher } from "+infra/adapters/system/web-page-fetcher.adapter";
import type { EnvironmentResultType } from "+infra/env";
import { FeedReaderFastXmlParserAdapter } from "./feed-reader-fast-xml-parser.adapter";
import { FeedReaderNoopAdapter } from "./feed-reader-noop.adapter";
import { WebPageFetcherWithConditionalCacheAdapter } from "./web-page-fetcher-with-conditional-cache.adapter";

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

export function createFeedReader(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.FeedReaderPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new FeedReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new FeedReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new FeedReaderNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new FeedReaderFastXmlParserAdapter({
      WebPageFetcher: new WebPageFetcherWithConditionalCacheAdapter({
        inner: createWebPageFetcher({ max: tools.Size.fromMB(20) }, deps),
      }),
    }),
  }[Env.type];
}
