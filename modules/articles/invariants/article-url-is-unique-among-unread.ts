import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";

class ArticleUrlIsUniqueAmongUnreadError extends Error {}

type ArticleUrlIsUniqueAmongUnreadConfigType = { count: tools.IntegerNonNegativeType };

class ArticleUrlIsUniqueAmongUnreadFactory extends bg.Invariant<ArticleUrlIsUniqueAmongUnreadConfigType> {
  passes(config: ArticleUrlIsUniqueAmongUnreadConfigType) {
    return config.count === 0;
  }

  // Stryker disable next-line StringLiteral
  message = "article.url.is.unique.among.unread";
  error = ArticleUrlIsUniqueAmongUnreadError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleUrlIsUniqueAmongUnread = new ArticleUrlIsUniqueAmongUnreadFactory();
