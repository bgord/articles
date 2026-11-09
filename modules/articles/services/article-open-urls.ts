import type { ArticleUrl } from "../value-objects/article-url";
import type { ArticleUrlValueType } from "../value-objects/article-url-value";
import { ArticleUrlMirror } from "./article-url-mirror";

export type ArticleOpenUrlsType = {
  article: ArticleUrlValueType;
  homepage: ArticleUrlValueType;
  comments: ArticleUrlValueType | null;
};

export class ArticleOpenUrls {
  static for(url: ArticleUrl, comments: ArticleUrlValueType | null): ArticleOpenUrlsType {
    return { article: ArticleUrlMirror.for(url), homepage: url.origin(), comments };
  }
}
