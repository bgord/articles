import type * as VO from "+articles/value-objects";

export type ArticleUrlPartsType = { host: string; path: string };

export class ArticleUrlParts {
  static from(url: VO.ArticleUrlValueType): ArticleUrlPartsType {
    const { hostname, pathname, search } = new URL(url);

    return { host: hostname.replace(/^www\./, ""), path: pathname + search };
  }
}
