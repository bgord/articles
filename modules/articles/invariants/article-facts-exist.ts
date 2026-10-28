import * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";

class ArticleFactsExistError extends Error {}

type ArticleFactsExistConfigType = { article: Queries.ArticleFacts | null };
type ArticleFactsExistPassedConfigType = { article: Queries.ArticleFacts };

class ArticleFactsExistFactory extends bg.Invariant<
  ArticleFactsExistConfigType,
  ArticleFactsExistPassedConfigType
> {
  passes(config: ArticleFactsExistConfigType) {
    return config.article !== null;
  }

  // Stryker disable next-line StringLiteral
  message = "article.exists";
  error = ArticleFactsExistError;
  kind = bg.InvariantFailureKind.not_found;
}

export const ArticleFactsExist = new ArticleFactsExistFactory();
