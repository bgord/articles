// cSpell:ignore linkedom
import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { FeedLinkDiscovererCompositeAdapter } from "./feed-link-discoverer-composite.adapter";
import { FeedLinkDiscovererLinkedomAdapter } from "./feed-link-discoverer-linkedom.adapter";
import { FeedLinkDiscovererNoopAdapter } from "./feed-link-discoverer-noop.adapter";
import { FeedLinkDiscovererYoutubeAdapter } from "./feed-link-discoverer-youtube.adapter";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export function createFeedLinkDiscoverer(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.FeedLinkDiscovererPort {
  const Linkedom = new FeedLinkDiscovererLinkedomAdapter(deps);
  const Youtube = new FeedLinkDiscovererYoutubeAdapter({ ...deps, FeedLinkDiscoverer: Linkedom });

  return {
    [bg.NodeEnvironmentEnum.local]: new FeedLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new FeedLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new FeedLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new FeedLinkDiscovererCompositeAdapter({
      inner: [Youtube, Linkedom],
    }),
  }[Env.type];
}
