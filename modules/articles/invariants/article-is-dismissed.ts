import * as bg from "@bgord/bun";
import * as VO from "+articles/value-objects";

class ArticleIsDismissedError extends Error {}

type ArticleIsDismissedConfigType = { status: VO.ArticleStatusEnum };

class ArticleIsDismissedFactory extends bg.Invariant<ArticleIsDismissedConfigType> {
  passes(config: ArticleIsDismissedConfigType) {
    return config.status === VO.ArticleStatusEnum.dismissed;
  }

  // Stryker disable next-line StringLiteral
  message = "article.is.dismissed";
  error = ArticleIsDismissedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleIsDismissed = new ArticleIsDismissedFactory();
