import type * as Sources from "+sources";

export class SourceIconLinkDiscovererNoopAdapter implements Sources.Ports.SourceIconLinkDiscovererPort {
  async discover(_url: Sources.VO.SourceUrlValueType): Promise<Sources.Ports.SourceIconLinks> {
    return { icons: [], appleTouchIcons: [] };
  }
}
