import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Assessments from "+assessments";

describe("InterestModelHasEnoughSamples", () => {
  test("passes - at the minimum", () => {
    const config = { positives: tools.Int.nonNegative(50), negatives: tools.Int.nonNegative(50) };

    expect(Assessments.Invariants.InterestModelHasEnoughSamples.passes(config)).toEqual(true);
  });

  test("fails - positives below the minimum", () => {
    const config = { positives: tools.Int.nonNegative(49), negatives: tools.Int.nonNegative(50) };

    expect(Assessments.Invariants.InterestModelHasEnoughSamples.passes(config)).toEqual(false);
  });

  test("fails - negatives below the minimum", () => {
    const config = { positives: tools.Int.nonNegative(50), negatives: tools.Int.nonNegative(49) };

    expect(Assessments.Invariants.InterestModelHasEnoughSamples.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = { positives: tools.Int.nonNegative(49), negatives: tools.Int.nonNegative(49) };

    expect(() => Assessments.Invariants.InterestModelHasEnoughSamples.enforce(config)).toThrow(
      Assessments.Invariants.InterestModelHasEnoughSamples.error,
    );
  });
});
