import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleSource", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleSource, "web").success).toEqual(true);
  });

  test("rejects invalid", () => {
    expect(() => v.parse(Articles.VO.ArticleSource, "invalid")).toThrow("article.source.invalid");
  });
});
