import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleSource", () => {
  test("happy path - web", () => {
    expect(v.safeParse(Articles.VO.ArticleSource, { type: "web" }).success).toEqual(true);
  });

  test("happy path - rss", () => {
    expect(
      v.safeParse(Articles.VO.ArticleSource, {
        type: "rss",
        sourceId: "8c2d4f1a-6b3e-4a7c-9d5f-1e2a3b4c5d6e",
      }).success,
    ).toEqual(true);
  });

  test("happy path - web drops sourceId", () => {
    expect(
      v.parse(Articles.VO.ArticleSource, { type: "web", sourceId: "8c2d4f1a-6b3e-4a7c-9d5f-1e2a3b4c5d6e" }),
    ).toEqual(v.parse(Articles.VO.ArticleSource, { type: "web" }));
  });

  test("rejects invalid type", () => {
    expect(() => v.parse(Articles.VO.ArticleSource, { type: "invalid" })).toThrow("article.source.invalid");
  });

  test("rejects non-object", () => {
    expect(() => v.parse(Articles.VO.ArticleSource, "web")).toThrow("article.source.invalid");
  });

  test("rejects rss without sourceId", () => {
    expect(() => v.parse(Articles.VO.ArticleSource, { type: "rss" })).toThrow("article.source.invalid");
  });

  test("rejects rss with invalid sourceId", () => {
    expect(() => v.parse(Articles.VO.ArticleSource, { type: "rss", sourceId: "invalid" })).toThrow(
      "uuid.type",
    );
  });
});
