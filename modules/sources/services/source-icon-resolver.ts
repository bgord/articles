import * as v from "valibot";
import type * as Ports from "+sources/ports";
import * as VO from "+sources/value-objects";
import { SourceIconCandidates } from "./source-icon-candidates";

type Dependencies = {
  SourceIconLinkDiscoverer: Ports.SourceIconLinkDiscovererPort;
  SourceIconReader: Ports.SourceIconReaderPort;
};

export class SourceIconResolver {
  constructor(private readonly deps: Dependencies) {}

  async resolve(url: VO.SourceUrlType): Promise<VO.SourceIcon | null> {
    const site = v.parse(VO.SourceUrl, new URL(url).origin);
    const discovered = await this.deps.SourceIconLinkDiscoverer.discover(site);

    for (const candidate of SourceIconCandidates.build(site, discovered)) {
      const file = await this.deps.SourceIconReader.read(candidate);
      if (!file) continue;

      const icon = VO.SourceIcon.parse(file);
      if (!icon) continue;

      return icon;
    }

    return null;
  }
}
