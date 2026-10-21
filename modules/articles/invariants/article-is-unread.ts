import * as bg from "@bgord/bun";
import * as VO from "+articles/value-objects";

class ArticleIsUnreadError extends Error {}

type ArticleIsUnreadConfigType = { status: VO.ArticleStatusEnum };

class ArticleIsUnreadFactory extends bg.Invariant<ArticleIsUnreadConfigType> {
  passes(config: ArticleIsUnreadConfigType) {
    return config.status === VO.ArticleStatusEnum.unread;
  }

  // Stryker disable next-line StringLiteral
  message = "article.is.unread";
  error = ArticleIsUnreadError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleIsUnread = new ArticleIsUnreadFactory();
