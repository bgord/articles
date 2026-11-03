import type * as Queries from "+articles/queries";
import { ArticleResurfaceLimit } from "../value-objects/article-resurface-limit";
import type { ArticleResurfaceSelectionStrategy } from "./article-resurface-selection.strategy";

export class ArticleResurfaceSelectionOldestStrategy implements ArticleResurfaceSelectionStrategy {
  select(
    candidates: ReadonlyArray<Queries.ArticleResurfaceCandidate>,
  ): ReadonlyArray<Queries.ArticleResurfaceCandidate> {
    return candidates.toSorted((a, b) => a.createdAt - b.createdAt).slice(0, ArticleResurfaceLimit);
  }
}
