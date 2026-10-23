import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleReadingTime", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleReadingTime, 1).success).toEqual(true);
  });

  test("rejects zero", () => {
    expect(() => v.parse(Articles.VO.ArticleReadingTime, 0)).toThrow("integer.positive.invalid");
  });

  test("rejects non-integer", () => {
    expect(() => v.parse(Articles.VO.ArticleReadingTime, 1.5)).toThrow("integer.positive.type");
  });
});
