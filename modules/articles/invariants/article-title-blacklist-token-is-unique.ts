import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class ArticleTitleBlacklistTokenIsUniqueError extends Error {}

type ArticleTitleBlacklistTokenIsUniqueConfigType = { count: tools.IntegerNonNegativeType };

class ArticleTitleBlacklistTokenIsUniqueFactory extends bg.Invariant<ArticleTitleBlacklistTokenIsUniqueConfigType> {
  passes(config: ArticleTitleBlacklistTokenIsUniqueConfigType) {
    return config.count === 0;
  }

  // Stryker disable next-line StringLiteral
  message = "article.title.blacklist.token.is.unique";
  error = ArticleTitleBlacklistTokenIsUniqueError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleTitleBlacklistTokenIsUnique = new ArticleTitleBlacklistTokenIsUniqueFactory();
