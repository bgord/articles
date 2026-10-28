import * as v from "valibot";

export const ArticleArchiveFavoriteError = { invalid: "article.archive.favorite.invalid" };

export const ArticleArchiveFavorite = v.literal(true, ArticleArchiveFavoriteError.invalid);
export type ArticleArchiveFavoriteType = v.InferOutput<typeof ArticleArchiveFavorite>;
