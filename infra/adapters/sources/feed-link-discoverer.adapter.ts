import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import type * as System from "+system";
import { FeedLinkDiscovererHtmlRewriterAdapter } from "./feed-link-discoverer-html-rewriter.adapter";
import { FeedLinkDiscovererNoopAdapter } from "./feed-link-discoverer-noop.adapter";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export function createFeedLinkDiscoverer(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.FeedLinkDiscovererPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new FeedLinkDiscovererHtmlRewriterAdapter(deps),
    [bg.NodeEnvironmentEnum.test]: new FeedLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new FeedLinkDiscovererHtmlRewriterAdapter(deps),
    [bg.NodeEnvironmentEnum.production]: new FeedLinkDiscovererHtmlRewriterAdapter(deps),
  }[Env.type];
}
