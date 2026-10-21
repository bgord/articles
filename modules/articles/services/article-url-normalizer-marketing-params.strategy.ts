import type { ArticleUrlNormalizerStrategy } from "./article-url-normalizer.strategy";

export class ArticleUrlNormalizerMarketingParamsStrategy implements ArticleUrlNormalizerStrategy {
  static readonly PARAMS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "ck_subscriber_id",
    "ref",
  ];

  normalize(url: URL): URL {
    const result = new URL(url);

    for (const param of ArticleUrlNormalizerMarketingParamsStrategy.PARAMS) result.searchParams.delete(param);

    return result;
  }
}
