import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleTitleNotBlacklisted", () => {
  test("passes - no blacklisted token", () => {
    const config = { tokens: mocks.articleTitleTokens, blacklist: mocks.articleTitleBlacklist };

    expect(Articles.Invariants.ArticleTitleNotBlacklisted.passes(config)).toEqual(true);
  });

  test("passes - no tokens", () => {
    const config = { tokens: [], blacklist: mocks.articleTitleBlacklistMatching };

    expect(Articles.Invariants.ArticleTitleNotBlacklisted.passes(config)).toEqual(true);
  });

  test("fails - blacklisted token", () => {
    const config = { tokens: mocks.articleTitleTokens, blacklist: mocks.articleTitleBlacklistMatching };

    expect(Articles.Invariants.ArticleTitleNotBlacklisted.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { tokens: mocks.articleTitleTokens, blacklist: mocks.articleTitleBlacklistMatching };

    expect(() => Articles.Invariants.ArticleTitleNotBlacklisted.enforce(config)).toThrow(
      Articles.Invariants.ArticleTitleNotBlacklisted.error,
    );
  });
});
