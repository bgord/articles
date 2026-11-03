import * as bg from "@bgord/bun";
import * as VO from "+articles/value-objects";

class ArticleIsRestorableError extends Error {}

type ArticleIsRestorableConfigType = { status: VO.ArticleStatusEnum };

class ArticleIsRestorableFactory extends bg.Invariant<ArticleIsRestorableConfigType> {
  passes(config: ArticleIsRestorableConfigType) {
    return [
      VO.ArticleStatusEnum.read,
      VO.ArticleStatusEnum.dismissed,
      VO.ArticleStatusEnum.delivered,
    ].includes(config.status);
  }

  // Stryker disable next-line StringLiteral
  message = "article.is.restorable";
  error = ArticleIsRestorableError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleIsRestorable = new ArticleIsRestorableFactory();
