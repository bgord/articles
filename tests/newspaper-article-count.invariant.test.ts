import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Newspapers from "+newspapers";

describe("NewspaperArticleCount", () => {
  test("passes - one", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 1) };

    expect(Newspapers.Invariants.NewspaperArticleCount.passes(config)).toEqual(true);
  });

  test("passes - max", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 5) };

    expect(Newspapers.Invariants.NewspaperArticleCount.passes(config)).toEqual(true);
  });

  test("fails - empty", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 0) };

    expect(Newspapers.Invariants.NewspaperArticleCount.passes(config)).toEqual(false);
  });

  test("fails - above max", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 6) };

    expect(Newspapers.Invariants.NewspaperArticleCount.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 6) };

    expect(() => Newspapers.Invariants.NewspaperArticleCount.enforce(config)).toThrow(
      Newspapers.Invariants.NewspaperArticleCount.error,
    );
  });
});
