import * as v from "valibot";
import type { ArticleUrlNormalizerStrategy } from "+articles/services/article-url-normalizer.strategy";
import { ArticleHost, type ArticleHostType } from "./article-host";
import { ArticleUrlValue, type ArticleUrlValueType } from "./article-url-value";

export type ArticleUrlPartsType = { full: ArticleUrlValueType; host: ArticleHostType; path: string };

export class ArticleUrl {
  private constructor(private readonly value: ArticleUrlValueType) {}

  static fromString(candidate: string, normalizer: ArticleUrlNormalizerStrategy): ArticleUrl {
    const url = new URL(v.parse(ArticleUrlValue, candidate));
    url.hash = "";

    return new ArticleUrl(v.parse(ArticleUrlValue, normalizer.normalize(url).toString()));
  }

  static fromValue(value: ArticleUrlValueType): ArticleUrl {
    return new ArticleUrl(value);
  }

  get(): ArticleUrlValueType {
    return this.value;
  }

  host(): ArticleHostType {
    return v.parse(ArticleHost, new URL(this.value).hostname);
  }

  path(): string {
    const { pathname, search } = new URL(this.value);

    return pathname + search;
  }

  origin(): ArticleUrlValueType {
    return v.parse(ArticleUrlValue, new URL(this.value).origin);
  }

  parts(): ArticleUrlPartsType {
    return { full: this.get(), host: this.host(), path: this.path() };
  }
}
