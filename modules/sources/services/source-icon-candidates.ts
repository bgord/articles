import * as v from "valibot";
import * as VO from "+sources/value-objects";

export class SourceIconCandidates {
  static build(site: VO.SourceUrlType, discovered: ReadonlyArray<string>): ReadonlyArray<VO.SourceUrlType> {
    const candidates = new Set([...discovered, `${new URL(site).origin}/favicon.ico`]);

    return [...candidates].flatMap((candidate) => {
      const result = v.safeParse(VO.SourceUrl, candidate);

      return result.success ? [result.output] : [];
    });
  }
}
