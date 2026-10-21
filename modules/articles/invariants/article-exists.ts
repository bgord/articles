import * as bg from "@bgord/bun";
import * as VO from "+articles/value-objects";

class ArticleExistsError extends Error {}

type ArticleExistsConfigType = { status: VO.ArticleStatusEnum };

class ArticleExistsFactory extends bg.Invariant<ArticleExistsConfigType> {
  passes(config: ArticleExistsConfigType) {
    return config.status !== VO.ArticleStatusEnum.initial;
  }

  // Stryker disable next-line StringLiteral
  message = "article.exists";
  error = ArticleExistsError;
  kind = bg.InvariantFailureKind.not_found;
}

export const ArticleExists = new ArticleExistsFactory();
