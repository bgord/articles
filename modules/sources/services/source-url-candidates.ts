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

  static build(
    url: VO.SourceUrlValueType,
    discovered: ReadonlyArray<string>,
  ): ReadonlyArray<VO.SourceUrlValueType> {
    const origin = VO.SourceUrl.fromValue(url).origin();

    const candidates = new Set([
      url,
      ...discovered,
      ...SourceUrlCandidates.COMMON_PATHS.map((path) => `${origin}${path}`),
    ]);

    return [...candidates].flatMap((candidate) => {
      const result = v.safeParse(VO.SourceUrlValue, candidate);

      return result.success ? [result.output] : [];
    });
  }
}
