import * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";

class ArticleOwnershipExistsError extends Error {}

type ArticleOwnershipExistsConfigType = { article: Queries.ArticleOwnership | null };
type ArticleOwnershipExistsPassedConfigType = { article: Queries.ArticleOwnership };

class ArticleOwnershipExistsFactory extends bg.Invariant<
  ArticleOwnershipExistsConfigType,
  ArticleOwnershipExistsPassedConfigType
> {
  passes(config: ArticleOwnershipExistsConfigType) {
    return config.article !== null;
  }

  // Stryker disable next-line StringLiteral
  message = "article.exists";
  error = ArticleOwnershipExistsError;
  kind = bg.InvariantFailureKind.not_found;
}

export const ArticleOwnershipExists = new ArticleOwnershipExistsFactory();
