import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type * as System from "+system";
import type { EnvironmentResultType } from "+infra/env";
import { FeedLinkDiscovererCompositeAdapter } from "./feed-link-discoverer-composite.adapter";
import { FeedLinkDiscovererHtmlRewriterAdapter } from "./feed-link-discoverer-html-rewriter.adapter";
import { FeedLinkDiscovererNoopAdapter } from "./feed-link-discoverer-noop.adapter";
import { FeedLinkDiscovererYoutubeAdapter } from "./feed-link-discoverer-youtube.adapter";

type Dependencies = { WebPageFetcher: System.Ports.WebPageFetcherPort };

export function createFeedLinkDiscoverer(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.FeedLinkDiscovererPort {
  const HtmlRewriter = new FeedLinkDiscovererHtmlRewriterAdapter(deps);
  const Youtube = new FeedLinkDiscovererYoutubeAdapter({ ...deps, FeedLinkDiscoverer: HtmlRewriter });

  return {
    [bg.NodeEnvironmentEnum.local]: new FeedLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new FeedLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new FeedLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new FeedLinkDiscovererCompositeAdapter({
      inner: [Youtube, HtmlRewriter],
    }),
  }[Env.type];
}
