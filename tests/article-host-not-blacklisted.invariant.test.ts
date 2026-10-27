// cSpell:ignore anexample
import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleHostNotBlacklisted", () => {
  test("passes - no blacklisted host", () => {
    const config = { host: mocks.articleUrlWithWwwParts.host, blacklist: mocks.articleHostBlacklist };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(true);
  });

  test("passes - empty blacklist", () => {
    const config = { host: mocks.articleUrlWithWwwParts.host, blacklist: [] };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(true);
  });

  test("passes - suffix without label boundary", () => {
    const config = { host: "anexample.com", blacklist: mocks.articleHostBlacklistMatching };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(true);
  });

  test("fails - blacklisted host", () => {
    const config = { host: mocks.articleUrlWithWwwParts.host, blacklist: mocks.articleHostBlacklistMatching };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(false);
  });

  test("fails - blacklisted host - subdomain", () => {
    const config = {
      host: mocks.articleUrlSubdomainParts.host,
      blacklist: mocks.articleHostBlacklistMatching,
    };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { host: mocks.articleUrlWithWwwParts.host, blacklist: mocks.articleHostBlacklistMatching };

    expect(() => Articles.Invariants.ArticleHostNotBlacklisted.enforce(config)).toThrow(
      Articles.Invariants.ArticleHostNotBlacklisted.error,
    );
  });
});
