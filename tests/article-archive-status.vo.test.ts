import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleArchiveStatus", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleArchiveStatus, "read").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleArchiveStatus, "dismissed").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleArchiveStatus, "delivered").success).toEqual(true);
  });

  test("rejects unread", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveStatus, "unread")).toThrow(
      "article.archive.status.invalid",
    );
  });

  test("rejects initial", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveStatus, "initial")).toThrow(
      "article.archive.status.invalid",
    );
  });

  test("rejects invalid", () => {
    expect(() => v.parse(Articles.VO.ArticleArchiveStatus, "invalid")).toThrow(
      "article.archive.status.invalid",
    );
  });
});
