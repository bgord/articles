import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleTitleBlacklistTokenIsUnique", () => {
  test("passes - not blacklisted", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 0) };

    expect(Articles.Invariants.ArticleTitleBlacklistTokenIsUnique.passes(config)).toEqual(true);
  });

  test("fails - blacklisted", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 1) };

    expect(Articles.Invariants.ArticleTitleBlacklistTokenIsUnique.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 1) };

    expect(() => Articles.Invariants.ArticleTitleBlacklistTokenIsUnique.enforce(config)).toThrow(
      Articles.Invariants.ArticleTitleBlacklistTokenIsUnique.error,
    );
  });
});
