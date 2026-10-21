import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";

describe("ArticleUrlNormalizerAllParamsStrategy", () => {
  test("removes all params", () => {
    const strategy = new Articles.Services.ArticleUrlNormalizerAllParamsStrategy();

    expect(strategy.normalize(new URL("https://example.com/article?id=1&utm_source=a")).toString()).toEqual(
      "https://example.com/article",
    );
  });

  test("keeps fragment", () => {
    const strategy = new Articles.Services.ArticleUrlNormalizerAllParamsStrategy();

    expect(strategy.normalize(new URL("https://example.com/article?id=1#section")).toString()).toEqual(
      "https://example.com/article#section",
    );
  });

  test("does not mutate input", () => {
    const strategy = new Articles.Services.ArticleUrlNormalizerAllParamsStrategy();
    const url = new URL("https://example.com/article?id=1");

    strategy.normalize(url);

    expect(url.toString()).toEqual("https://example.com/article?id=1");
  });
});
