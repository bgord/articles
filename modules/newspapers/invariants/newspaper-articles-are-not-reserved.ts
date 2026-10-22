import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class NewspaperArticlesAreNotReservedError extends Error {}

type NewspaperArticlesAreNotReservedConfigType = { count: tools.IntegerNonNegativeType };

class NewspaperArticlesAreNotReservedFactory extends bg.Invariant<NewspaperArticlesAreNotReservedConfigType> {
  passes(config: NewspaperArticlesAreNotReservedConfigType) {
    return config.count === 0;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.articles.are.not.reserved";
  error = NewspaperArticlesAreNotReservedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const NewspaperArticlesAreNotReserved = new NewspaperArticlesAreNotReservedFactory();
