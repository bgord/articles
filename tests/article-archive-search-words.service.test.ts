import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleArchiveSearchWords", () => {
  test("happy path", () => {
    const search = v.parse(Articles.VO.ArticleArchiveSearch, " Rust  async\trust ");

    expect(Articles.Services.ArticleArchiveSearchWords.from(search)).toEqual(["rust", "async"]);
  });
});
