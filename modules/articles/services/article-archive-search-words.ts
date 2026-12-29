import type * as VO from "+articles/value-objects";

export class ArticleArchiveSearchWords {
  static from(search: VO.ArticleArchiveSearchType): ReadonlyArray<string> {
    return [...new Set(search.toLowerCase().split(/\s+/))];
  }
}
