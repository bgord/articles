import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import { NewspaperArticleCountMax } from "+newspapers/value-objects";

class NewspaperArticleCountError extends Error {}

type NewspaperArticleCountConfigType = { count: tools.IntegerNonNegativeType };

class NewspaperArticleCountFactory extends bg.Invariant<NewspaperArticleCountConfigType> {
  passes(config: NewspaperArticleCountConfigType) {
    return config.count > 0 && config.count <= NewspaperArticleCountMax;
  }

  // Stryker disable next-line StringLiteral
  message = "newspaper.article.count";
  error = NewspaperArticleCountError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const NewspaperArticleCount = new NewspaperArticleCountFactory();
