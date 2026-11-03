import type * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";
import { ArticleResurfaceLimit } from "../value-objects/article-resurface-limit";
import type { ArticleResurfaceSelectionStrategy } from "./article-resurface-selection.strategy";

export class ArticleResurfaceSelectionRandomStrategy implements ArticleResurfaceSelectionStrategy {
  constructor(private readonly randomness: bg.RandomnessStrategy) {}

  select(
    candidates: ReadonlyArray<Queries.ArticleResurfaceCandidate>,
  ): ReadonlyArray<Queries.ArticleResurfaceCandidate> {
    return candidates
      .map((candidate) => ({ candidate, key: this.randomness.next() }))
      .toSorted((a, b) => a.key - b.key)
      .slice(0, ArticleResurfaceLimit)
      .map(({ candidate }) => candidate);
  }
}
