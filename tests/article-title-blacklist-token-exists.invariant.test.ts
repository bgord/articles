import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";

describe("ArticleTitleBlacklistTokenExists", () => {
  test("passes - blacklisted", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 1) };

    expect(Articles.Invariants.ArticleTitleBlacklistTokenExists.passes(config)).toEqual(true);
  });

  test("fails - not blacklisted", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 0) };

    expect(Articles.Invariants.ArticleTitleBlacklistTokenExists.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 0) };

    expect(() => Articles.Invariants.ArticleTitleBlacklistTokenExists.enforce(config)).toThrow(
      Articles.Invariants.ArticleTitleBlacklistTokenExists.error,
    );
  });
});
