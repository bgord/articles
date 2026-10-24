import type * as VO from "+articles/value-objects";

export type ArticleUrlPartsType = { full: VO.ArticleUrlValueType; host: string; path: string };

export class ArticleUrlParts {
  static from(full: VO.ArticleUrlValueType): ArticleUrlPartsType {
    const { hostname, pathname, search } = new URL(full);

    return { full, host: hostname.replace(/^www\./, ""), path: pathname + search };
  }
}
