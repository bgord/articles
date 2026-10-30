import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import { SourceArticleCursor } from "+app/services/source-article-cursor";
import * as mocks from "./mocks";

describe("SourceArticleCursor", () => {
  test("happy path", () => {
    expect(v.safeParse(SourceArticleCursor, { createdAt: mocks.T0.ms, id: mocks.articleId }).success).toEqual(
      true,
    );
  });

  test("rejects non-object", () => {
    expect(() => v.parse(SourceArticleCursor, "cursor")).toThrow("source.article.cursor.invalid");
  });

  test("rejects missing createdAt", () => {
    expect(() => v.parse(SourceArticleCursor, { id: mocks.articleId })).toThrow(
      "source.article.cursor.invalid",
    );
  });

  test("rejects missing id", () => {
    expect(() => v.parse(SourceArticleCursor, { createdAt: mocks.T0.ms })).toThrow(
      "source.article.cursor.invalid",
    );
  });

  test("rejects invalid createdAt", () => {
    expect(() => v.parse(SourceArticleCursor, { createdAt: "2025-01-01", id: mocks.articleId })).toThrow(
      "timestamp.type",
    );
  });

  test("rejects invalid id", () => {
    expect(() => v.parse(SourceArticleCursor, { createdAt: mocks.T0.ms, id: "invalid" })).toThrow(
      "uuid.type",
    );
  });
});
