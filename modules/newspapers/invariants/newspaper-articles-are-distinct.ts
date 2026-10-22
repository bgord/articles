import * as bg from "@bgord/bun";
import type * as ArticlesVO from "+articles/value-objects";

class NewspaperArticlesAreDistinctError extends Error {}

type NewspaperArticlesAreDistinctConfigType = { articleIds: ReadonlyArray<ArticlesVO.ArticleIdType> };

class NewspaperArticlesAreDistinctFactory extends bg.Invariant<NewspaperArticlesAreDistinctConfigType> {
  passes(config: NewspaperArticlesAreDistinctConfigType) {
    return new Set(config.articleIds).size === config.articleIds.length;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.articles.are.distinct";
  error = NewspaperArticlesAreDistinctError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const NewspaperArticlesAreDistinct = new NewspaperArticlesAreDistinctFactory();
