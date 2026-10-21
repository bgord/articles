import * as v from "valibot";
import * as VO from "+articles/value-objects";

export class ArticleTitleTokenizer {
  private static readonly WORD = /\w+/g;

  static tokenize(title: VO.ArticleTitleType | undefined): ReadonlyArray<VO.ArticleTitleTokenType> {
    const words = (title?.match(ArticleTitleTokenizer.WORD) ?? [])
      .map((word) => word.toLowerCase())
      .filter((word) => Number.isNaN(Number(word)));

    const tokens = words.flatMap((word) => {
      const token = v.safeParse(VO.ArticleTitleToken, word);

      return token.success ? [token.output] : [];
    });

    return Array.from(new Set(tokens));
  }
}
