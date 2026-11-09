// cSpell:ignore nytimes
import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleHost", () => {
  test("happy path", () => {
    expect(v.safeParse(Articles.VO.ArticleHost, "nytimes.com").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleHost, "markets.ft.com").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleHost, "spectrum.ieee.org").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleHost, "e-flux.com").success).toEqual(true);
    expect(v.safeParse(Articles.VO.ArticleHost, `${"a".repeat(249)}.com`).success).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Articles.VO.ArticleHost, null)).toThrow("article.host.type");
  });

  test("rejects too long", () => {
    expect(() => v.parse(Articles.VO.ArticleHost, `${"a".repeat(250)}.com`)).toThrow("article.host.invalid");
  });

  test("happy path - lowercased", () => {
    expect(v.parse(Articles.VO.ArticleHost, "NYTimes.com")).toEqual(
      v.parse(Articles.VO.ArticleHost, "nytimes.com"),
    );
  });

  test("happy path - www stripped", () => {
    expect(v.parse(Articles.VO.ArticleHost, "www.nytimes.com")).toEqual(
      v.parse(Articles.VO.ArticleHost, "nytimes.com"),
    );
  });

  test("happy path - inner www kept", () => {
    expect(v.parse(Articles.VO.ArticleHost, "blog.www.nytimes.com")).toEqual(
      "blog.www.nytimes.com" as Articles.VO.ArticleHostType,
    );
  });

  test("rejects no dot", () => {
    expect(() => v.parse(Articles.VO.ArticleHost, "localhost")).toThrow("article.host.invalid");
  });

  test("rejects hyphen at label edge", () => {
    expect(() => v.parse(Articles.VO.ArticleHost, "-nytimes.com")).toThrow("article.host.invalid");
    expect(() => v.parse(Articles.VO.ArticleHost, "nytimes-.com")).toThrow("article.host.invalid");
  });

  test("rejects empty label", () => {
    expect(() => v.parse(Articles.VO.ArticleHost, "nytimes..com")).toThrow("article.host.invalid");
    expect(() => v.parse(Articles.VO.ArticleHost, ".nytimes.com")).toThrow("article.host.invalid");
    expect(() => v.parse(Articles.VO.ArticleHost, "nytimes.com.")).toThrow("article.host.invalid");
  });

  test("rejects url", () => {
    expect(() => v.parse(Articles.VO.ArticleHost, "https://nytimes.com")).toThrow("article.host.invalid");
    expect(() => v.parse(Articles.VO.ArticleHost, "nytimes.com/section")).toThrow("article.host.invalid");
    expect(() => v.parse(Articles.VO.ArticleHost, "nytimes.com:443")).toThrow("article.host.invalid");
  });

  test("rejects whitespace", () => {
    expect(() => v.parse(Articles.VO.ArticleHost, " nytimes.com")).toThrow("article.host.invalid");
  });
});
