import * as v from "valibot";
import type * as Ports from "+sources/ports";
import * as VO from "+sources/value-objects";

export class SourceIconCandidates {
  static build(site: VO.SourceUrlType, links: Ports.SourceIconLinks): ReadonlyArray<VO.SourceIconUrlType> {
    const candidates = new Set([
      ...links.icons,
      ...links.appleTouchIcons,
      `${new URL(site).origin}/favicon.ico`,
    ]);

    return [...candidates].flatMap((candidate) => {
      const result = v.safeParse(VO.SourceIconUrl, candidate);

      return result.success ? [result.output] : [];
    });
  }
}
