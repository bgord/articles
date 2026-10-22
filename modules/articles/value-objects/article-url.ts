import * as v from "valibot";
import type { ArticleUrlNormalizerStrategy } from "+articles/services/article-url-normalizer.strategy";
import { ArticleUrlValue, type ArticleUrlValueType } from "./article-url-value";

export class ArticleUrl {
  private constructor(private readonly value: ArticleUrlValueType) {}

  static fromString(candidate: string, normalizer: ArticleUrlNormalizerStrategy): ArticleUrl {
    const url = new URL(v.parse(ArticleUrlValue, candidate));
    url.hash = "";

    return new ArticleUrl(v.parse(ArticleUrlValue, normalizer.normalize(url).toString()));
  }

  get(): ArticleUrlValueType {
    return this.value;
  }
}
