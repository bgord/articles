import type * as VO from "+sources/value-objects";

export type SourceUrlPartsType = { full: VO.SourceUrlType; host: string; path: string; initial: string };

export class SourceUrlParts {
  static from(full: VO.SourceUrlType): SourceUrlPartsType {
    const { hostname, pathname, search } = new URL(full);

    const host = hostname.replace(/^www\./, "");

    return { full, host, path: pathname + search, initial: host.charAt(0).toUpperCase() };
  }
}
