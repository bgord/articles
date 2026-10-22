import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class ArticleTitleBlacklistTokenExistsError extends Error {}

type ArticleTitleBlacklistTokenExistsConfigType = { count: tools.IntegerNonNegativeType };

class ArticleTitleBlacklistTokenExistsFactory extends bg.Invariant<ArticleTitleBlacklistTokenExistsConfigType> {
  passes(config: ArticleTitleBlacklistTokenExistsConfigType) {
    return config.count > 0;
  }

  // Stryker disable next-line StringLiteral
  message = "article.title.blacklist.token.exists";
  error = ArticleTitleBlacklistTokenExistsError;
  kind = bg.InvariantFailureKind.not_found;
}

export const ArticleTitleBlacklistTokenExists = new ArticleTitleBlacklistTokenExistsFactory();
