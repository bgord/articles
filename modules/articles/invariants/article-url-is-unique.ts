import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class ArticleUrlIsUniqueError extends Error {}

type ArticleUrlIsUniqueConfigType = { count: tools.IntegerNonNegativeType };

class ArticleUrlIsUniqueFactory extends bg.Invariant<ArticleUrlIsUniqueConfigType> {
  passes(config: ArticleUrlIsUniqueConfigType) {
    return config.count === 0;
  }

  // Stryker disable next-line StringLiteral
  message = "article.url.is.unique";
  error = ArticleUrlIsUniqueError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleUrlIsUnique = new ArticleUrlIsUniqueFactory();
