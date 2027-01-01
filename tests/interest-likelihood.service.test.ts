import { describe, expect, test } from "bun:test";
import * as Assessments from "+assessments";
import * as mocks from "./mocks";

describe("InterestLikelihood", () => {
  test("isLikely - true", () => {
    expect(Assessments.Services.InterestLikelihood.isLikely(mocks.interestProbability.likely)).toEqual(true);
  });

  test("isLikely - false - below likely", () => {
    expect(Assessments.Services.InterestLikelihood.isLikely(mocks.interestProbability.belowLikely)).toEqual(
      false,
    );
  });

  test("isLikely - false - not scored", () => {
    expect(Assessments.Services.InterestLikelihood.isLikely(null)).toEqual(false);
  });
});
