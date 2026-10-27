import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class ArticleHostBlacklistHostIsUniqueError extends Error {}

type ArticleHostBlacklistHostIsUniqueConfigType = { count: tools.IntegerNonNegativeType };

class ArticleHostBlacklistHostIsUniqueFactory extends bg.Invariant<ArticleHostBlacklistHostIsUniqueConfigType> {
  passes(config: ArticleHostBlacklistHostIsUniqueConfigType) {
    return config.count === 0;
  }

  // Stryker disable next-line StringLiteral
  message = "article.host.blacklist.host.is.unique";
  error = ArticleHostBlacklistHostIsUniqueError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleHostBlacklistHostIsUnique = new ArticleHostBlacklistHostIsUniqueFactory();
