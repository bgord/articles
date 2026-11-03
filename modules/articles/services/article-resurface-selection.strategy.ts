import type * as Queries from "+articles/queries";

export interface ArticleResurfaceSelectionStrategy {
  select(
    candidates: ReadonlyArray<Queries.ArticleResurfaceCandidate>,
  ): ReadonlyArray<Queries.ArticleResurfaceCandidate>;
}
