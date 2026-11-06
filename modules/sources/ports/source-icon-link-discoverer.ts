import type * as VO from "+sources/value-objects";

export type SourceIconLinks = {
  icons: ReadonlyArray<string>;
  appleTouchIcons: ReadonlyArray<string>;
};

export interface SourceIconLinkDiscovererPort {
  discover(url: VO.SourceUrlType): Promise<SourceIconLinks>;
}
