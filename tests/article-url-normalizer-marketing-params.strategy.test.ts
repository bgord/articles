import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";

describe("ArticleUrlNormalizerMarketingParamsStrategy", () => {
  test("removes marketing params", () => {
    const strategy = new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy();

    expect(
      strategy
        .normalize(
          new URL(
            "https://example.com/article?utm_source=a&utm_medium=b&utm_campaign=c&utm_term=d&utm_content=e&ck_subscriber_id=f&ref=g",
          ),
        )
        .toString(),
    ).toEqual("https://example.com/article");
  });

  test("keeps other params", () => {
    const strategy = new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy();

    expect(strategy.normalize(new URL("https://example.com/article?id=1&utm_source=a")).toString()).toEqual(
      "https://example.com/article?id=1",
    );
  });

  test("does not mutate input", () => {
    const strategy = new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy();
    const url = new URL("https://example.com/article?utm_source=a");

    strategy.normalize(url);

    expect(url.toString()).toEqual("https://example.com/article?utm_source=a");
  });
});
