import type * as VO from "+sources/value-objects";

export type SourceIconLinks = {
  icons: ReadonlyArray<string>;
  appleTouchIcons: ReadonlyArray<string>;
};

export interface SourceIconLinkDiscovererPort {
  discover(url: VO.SourceUrlValueType): Promise<SourceIconLinks>;
}
