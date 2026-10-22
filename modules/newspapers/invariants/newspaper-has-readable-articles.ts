import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class NewspaperHasReadableArticlesError extends Error {}

type NewspaperHasReadableArticlesConfigType = { count: tools.IntegerNonNegativeType };

class NewspaperHasReadableArticlesFactory extends bg.Invariant<NewspaperHasReadableArticlesConfigType> {
  passes(config: NewspaperHasReadableArticlesConfigType) {
    return config.count > 0;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.has.readable.articles";
  error = NewspaperHasReadableArticlesError;
  kind = bg.InvariantFailureKind.precondition;
}

export const NewspaperHasReadableArticles = new NewspaperHasReadableArticlesFactory();
