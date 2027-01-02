import type * as Ports from "+sources/ports";
import type * as VO from "+sources/value-objects";
import { SourceUrlCandidates } from "./source-url-candidates";

export const SourceUrlResolverError = { Unresolvable: "source.url.unresolvable" } as const;

type Dependencies = {
  FeedReader: Ports.FeedReaderPort;
  FeedLinkDiscoverer: Ports.FeedLinkDiscovererPort;
};

export class SourceUrlResolver {
  constructor(private readonly deps: Dependencies) {}

  async resolve(url: VO.SourceUrlValueType): Promise<VO.SourceUrlValueType> {
    const discovered = await this.deps.FeedLinkDiscoverer.discover(url);
    const candidates = SourceUrlCandidates.build(url, discovered);

    const results = await Promise.allSettled(
      candidates.map((candidate) => this.deps.FeedReader.read(candidate)),
    );

    const resolved = candidates[results.findIndex((result) => result.status === "fulfilled")];

    if (!resolved) throw new Error(SourceUrlResolverError.Unresolvable);

    return resolved;
  }
}
