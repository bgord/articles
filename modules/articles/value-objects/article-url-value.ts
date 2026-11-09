import * as v from "valibot";
import { ArticleUrlMax } from "./article-url.validation";

export const ArticleUrlValueError = { Type: "article.url.type", Invalid: "article.url.invalid" };

const ArticleUrlProtocols = ["http:", "https:"];

export const ArticleUrlValue = v.pipe(
  v.string(ArticleUrlValueError.Type),
  v.trim(),
  v.url(ArticleUrlValueError.Invalid),
  v.check((url) => {
    const parsed = URL.parse(url);

    // Stryker disable next-line BooleanLiteral: v.url rejects unparsable input before this check
    if (!parsed) return false;

    return ArticleUrlProtocols.includes(parsed.protocol);
  }, ArticleUrlValueError.Invalid),
  v.maxLength(ArticleUrlMax, ArticleUrlValueError.Invalid),
  // Stryker disable next-line StringLiteral
  v.brand("ArticleUrlValue"),
);

export type ArticleUrlValueType = v.InferOutput<typeof ArticleUrlValue>;
