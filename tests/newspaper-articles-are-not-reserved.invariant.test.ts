import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Newspapers from "+newspapers";

describe("NewspaperArticlesAreNotReserved", () => {
  test("passes - none reserved", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 0) };

    expect(Newspapers.Invariants.NewspaperArticlesAreNotReserved.passes(config)).toEqual(true);
  });

  test("fails - reserved", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 1) };

    expect(Newspapers.Invariants.NewspaperArticlesAreNotReserved.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { count: v.parse(tools.IntegerNonNegative, 1) };

    expect(() => Newspapers.Invariants.NewspaperArticlesAreNotReserved.enforce(config)).toThrow(
      Newspapers.Invariants.NewspaperArticlesAreNotReserved.error,
    );
  });
});
