import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Preferences from "+preferences";

describe("ArticleResurfacing", () => {
  test("happy path", () => {
    expect(v.safeParse(Preferences.VO.ArticleResurfacing, "on").success).toEqual(true);
  });

  test("rejects invalid", () => {
    expect(() => v.parse(Preferences.VO.ArticleResurfacing, "invalid")).toThrow("article.resurfacing.invalid");
  });
});
