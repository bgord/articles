import * as v from "valibot";
import * as VO from "+sources/value-objects";

export class SourceUrlCandidates {
  static readonly COMMON_PATHS = [
    "/rss",
    "/rss.xml",
    "/feed",
    "/feed.xml",
    "/index.xml",
    "/atom.xml",
    "/feeds.xml",
    "/blog/rss.xml",
  ];

  static build(url: VO.SourceUrlType, discovered: ReadonlyArray<string>): ReadonlyArray<VO.SourceUrlType> {
    const origin = new URL(url).origin;

    const candidates = new Set([
      url,
      ...discovered,
      ...SourceUrlCandidates.COMMON_PATHS.map((path) => `${origin}${path}`),
    ]);

    return [...candidates].flatMap((candidate) => {
      const result = v.safeParse(VO.SourceUrl, candidate);

      return result.success ? [result.output] : [];
    });
  }
}
