import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import { ArticleArchiveCursor } from "+app/services/article-archive-cursor";
import * as mocks from "./mocks";

describe("ArticleArchiveCursor", () => {
  test("happy path", () => {
    expect(
      v.safeParse(ArticleArchiveCursor, { updatedAt: mocks.T0.ms, id: mocks.articleId }).success,
    ).toEqual(true);
  });

  test("rejects non-object", () => {
    expect(() => v.parse(ArticleArchiveCursor, "cursor")).toThrow("article.archive.cursor.invalid");
  });

  test("rejects missing updatedAt", () => {
    expect(() => v.parse(ArticleArchiveCursor, { id: mocks.articleId })).toThrow(
      "article.archive.cursor.invalid",
    );
  });

  test("rejects missing id", () => {
    expect(() => v.parse(ArticleArchiveCursor, { updatedAt: mocks.T0.ms })).toThrow(
      "article.archive.cursor.invalid",
    );
  });

  test("rejects invalid updatedAt", () => {
    expect(() => v.parse(ArticleArchiveCursor, { updatedAt: "2025-01-01", id: mocks.articleId })).toThrow(
      "timestamp.type",
    );
  });

  test("rejects invalid id", () => {
    expect(() => v.parse(ArticleArchiveCursor, { updatedAt: mocks.T0.ms, id: "invalid" })).toThrow(
      "uuid.type",
    );
  });
});
