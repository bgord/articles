import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class ArticleHostBlacklistHostExistsError extends Error {}

type ArticleHostBlacklistHostExistsConfigType = { count: tools.IntegerNonNegativeType };

class ArticleHostBlacklistHostExistsFactory extends bg.Invariant<ArticleHostBlacklistHostExistsConfigType> {
  passes(config: ArticleHostBlacklistHostExistsConfigType) {
    return config.count > 0;
  }

  // Stryker disable next-line StringLiteral
  message = "article.host.blacklist.host.exists";
  error = ArticleHostBlacklistHostExistsError;
  kind = bg.InvariantFailureKind.not_found;
}

export const ArticleHostBlacklistHostExists = new ArticleHostBlacklistHostExistsFactory();
