import * as v from "valibot";
import { SourceId } from "+sources/value-objects";
import { ArticleSourceTypeEnum } from "./article-source-type";

export const ArticleSourceError = { invalid: "article.source.invalid" };

const ArticleSourceWeb = v.object({ type: v.literal(ArticleSourceTypeEnum.web) }, ArticleSourceError.invalid);

const ArticleSourceRss = v.object(
  { type: v.literal(ArticleSourceTypeEnum.rss), sourceId: SourceId },
  ArticleSourceError.invalid,
);

export const ArticleSource = v.variant(
  "type",
  [ArticleSourceWeb, ArticleSourceRss],
  ArticleSourceError.invalid,
);
export type ArticleSourceType = v.InferOutput<typeof ArticleSource>;
