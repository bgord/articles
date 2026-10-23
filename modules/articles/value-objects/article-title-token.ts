import * as v from "valibot";
import {
  ArticleTitleTokenMax,
  ArticleTitleTokenMin,
  ArticleTitleTokenPattern,
} from "./article-title-token.validation";

export const ArticleTitleTokenError = {
  Type: "article.title.token.type",
  Invalid: "article.title.token.invalid",
};

export const ArticleTitleToken = v.pipe(
  v.string(ArticleTitleTokenError.Type),
  v.normalize("NFC"),
  v.minLength(ArticleTitleTokenMin, ArticleTitleTokenError.Invalid),
  v.maxLength(ArticleTitleTokenMax, ArticleTitleTokenError.Invalid),
  v.regex(new RegExp(`^${ArticleTitleTokenPattern}$`, "u"), ArticleTitleTokenError.Invalid),
  v.check((value) => Number.isNaN(Number(value)), ArticleTitleTokenError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleTitleToken"),
);

export type ArticleTitleTokenType = v.InferOutput<typeof ArticleTitleToken>;
