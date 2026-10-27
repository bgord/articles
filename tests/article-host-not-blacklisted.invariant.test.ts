import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleHostNotBlacklisted", () => {
  test("passes - no blacklisted host", () => {
    const config = { host: mocks.articleHost, blacklist: mocks.articleHostBlacklist };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(true);
  });

  test("passes - empty blacklist", () => {
    const config = { host: mocks.articleHost, blacklist: [] };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(true);
  });

  test("passes - suffix without label boundary", () => {
    const config = {
      host: mocks.articleHostWithoutLabelBoundary,
      blacklist: mocks.articleHostBlacklistMatching,
    };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(true);
  });

  test("fails - blacklisted host", () => {
    const config = { host: mocks.articleHost, blacklist: mocks.articleHostBlacklistMatching };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(false);
  });

  test("fails - blacklisted host - subdomain", () => {
    const config = { host: mocks.articleHostSubdomain, blacklist: mocks.articleHostBlacklistMatching };

    expect(Articles.Invariants.ArticleHostNotBlacklisted.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { host: mocks.articleHost, blacklist: mocks.articleHostBlacklistMatching };

    expect(() => Articles.Invariants.ArticleHostNotBlacklisted.enforce(config)).toThrow(
      Articles.Invariants.ArticleHostNotBlacklisted.error,
    );
  });
});
