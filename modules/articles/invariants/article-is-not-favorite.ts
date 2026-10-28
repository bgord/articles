import * as bg from "@bgord/bun";

class ArticleIsNotFavoriteError extends Error {}

type ArticleIsNotFavoriteConfigType = { favorite: boolean };

class ArticleIsNotFavoriteFactory extends bg.Invariant<ArticleIsNotFavoriteConfigType> {
  passes(config: ArticleIsNotFavoriteConfigType) {
    return !config.favorite;
  }

  // Stryker disable next-line StringLiteral
  message = "article.is.not.favorite";
  error = ArticleIsNotFavoriteError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleIsNotFavorite = new ArticleIsNotFavoriteFactory();
