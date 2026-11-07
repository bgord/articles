// cSpell:ignore linkedom
import * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import type { EnvironmentResultType } from "+infra/env";
import { SourceIconLinkDiscovererLinkedomAdapter } from "./source-icon-link-discoverer-linkedom.adapter";
import { SourceIconLinkDiscovererNoopAdapter } from "./source-icon-link-discoverer-noop.adapter";

type Dependencies = { WebPageFetcher: bg.WebPageFetcherPort };

export function createSourceIconLinkDiscoverer(
  Env: EnvironmentResultType,
  deps: Dependencies,
): Sources.Ports.SourceIconLinkDiscovererPort {
  return {
    [bg.NodeEnvironmentEnum.local]: new SourceIconLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.test]: new SourceIconLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.staging]: new SourceIconLinkDiscovererNoopAdapter(),
    [bg.NodeEnvironmentEnum.production]: new SourceIconLinkDiscovererLinkedomAdapter(deps),
  }[Env.type];
}
