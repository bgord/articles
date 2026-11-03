import type * as bg from "@bgord/bun";
import * as v from "valibot";
import { ArticleResurfacingDefault } from "./article-resurfacing.validation";
import { ArticleResurfacingOptions } from "./article-resurfacing-options";

export const ArticleResurfacingError = { invalid: "article.resurfacing.invalid" };

export const ArticleResurfacing = v.enum(ArticleResurfacingOptions, ArticleResurfacingError.invalid);
export type ArticleResurfacingType = v.InferOutput<typeof ArticleResurfacing>;

export const ArticleResurfacingPreference = {
  key: "article_resurfacing",
  field: "articleResurfacing",
  schema: ArticleResurfacing,
  default: ArticleResurfacingDefault,
} as const satisfies bg.Preferences.VO.PreferenceDefinitionType;
