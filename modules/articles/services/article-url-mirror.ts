// cSpell:ignore xxcancel
import * as v from "valibot";
import type { ArticleUrl } from "../value-objects/article-url";
import { ArticleUrlValue, type ArticleUrlValueType } from "../value-objects/article-url-value";

export class ArticleUrlMirror {
  static readonly MIRRORS: ReadonlyMap<string, string> = new Map([
    ["x.com", "xxcancel.com"],
    ["twitter.com", "xxcancel.com"],
  ]);

  static for(url: ArticleUrl): ArticleUrlValueType {
    const mirror = ArticleUrlMirror.MIRRORS.get(url.host());

    if (!mirror) return url.get();

    const result = new URL(url.get());
    result.hostname = mirror;

    return v.parse(ArticleUrlValue, result.toString());
  }
}
