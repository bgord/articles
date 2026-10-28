import * as bg from "@bgord/bun";

class ArticleIsFavoriteError extends Error {}

type ArticleIsFavoriteConfigType = { favorite: boolean };

class ArticleIsFavoriteFactory extends bg.Invariant<ArticleIsFavoriteConfigType> {
  passes(config: ArticleIsFavoriteConfigType) {
    return config.favorite;
  }

  // Stryker disable next-line StringLiteral
  message = "article.is.favorite";
  error = ArticleIsFavoriteError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleIsFavorite = new ArticleIsFavoriteFactory();
