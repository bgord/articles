import * as v from "valibot";
import * as VO from "+sources/value-objects";

export type SourceUrlPartsType = {
  full: VO.SourceUrlType;
  host: VO.SourceHostType;
  path: string;
  initial: string;
};

export class SourceUrlParts {
  static from(full: VO.SourceUrlType): SourceUrlPartsType {
    const { hostname, pathname, search } = new URL(full);

    const host = v.parse(VO.SourceHost, hostname);

    return { full, host, path: pathname + search, initial: host.charAt(0).toUpperCase() };
  }
}
