import type { ArticleUrlNormalizerStrategy } from "./article-url-normalizer.strategy";

export class ArticleUrlNormalizerAllParamsStrategy implements ArticleUrlNormalizerStrategy {
  normalize(url: URL): URL {
    const result = new URL(url);

    result.search = "";

    return result;
  }
}
