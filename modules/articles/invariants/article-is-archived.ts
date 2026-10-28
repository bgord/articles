import * as bg from "@bgord/bun";
import * as VO from "+articles/value-objects";

class ArticleIsArchivedError extends Error {}

type ArticleIsArchivedConfigType = { status: VO.ArticleStatusEnum };

class ArticleIsArchivedFactory extends bg.Invariant<ArticleIsArchivedConfigType> {
  passes(config: ArticleIsArchivedConfigType) {
    return VO.ArticleArchiveStatusOptions.some((status) => status === config.status);
  }

  // Stryker disable next-line StringLiteral
  message = "article.is.archived";
  error = ArticleIsArchivedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleIsArchived = new ArticleIsArchivedFactory();
