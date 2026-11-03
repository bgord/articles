import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleUnreadCursor", () => {
  test("happy path", () => {
    expect(
      v.safeParse(Articles.VO.ArticleUnreadCursor, { updatedAt: mocks.T0.ms, id: mocks.articleId }).success,
    ).toEqual(true);
  });

  test("rejects non-object", () => {
    expect(() => v.parse(Articles.VO.ArticleUnreadCursor, "cursor")).toThrow("article.unread.cursor.invalid");
  });

  test("rejects missing updatedAt", () => {
    expect(() => v.parse(Articles.VO.ArticleUnreadCursor, { id: mocks.articleId })).toThrow(
      "article.unread.cursor.invalid",
    );
  });

  test("rejects missing id", () => {
    expect(() => v.parse(Articles.VO.ArticleUnreadCursor, { updatedAt: mocks.T0.ms })).toThrow(
      "article.unread.cursor.invalid",
    );
  });

  test("rejects invalid updatedAt", () => {
    expect(() =>
      v.parse(Articles.VO.ArticleUnreadCursor, { updatedAt: "2025-01-01", id: mocks.articleId }),
    ).toThrow("timestamp.type");
  });

  test("rejects invalid id", () => {
    expect(() => v.parse(Articles.VO.ArticleUnreadCursor, { updatedAt: mocks.T0.ms, id: "invalid" })).toThrow(
      "uuid.type",
    );
  });
});
