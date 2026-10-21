export interface ArticleUrlNormalizerStrategy {
  normalize(url: URL): URL;
}
