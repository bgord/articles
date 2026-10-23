// cSpell:ignore unscored
import { describe, expect, test } from "bun:test";
import * as Assessments from "+assessments";
import * as mocks from "./mocks";

describe("InterestBand", () => {
  test("unscored", () => {
    const result = Assessments.Services.InterestBand.from(null);

    expect(result).toEqual(Assessments.VO.InterestBandEnum.unscored);
  });

  test("likely", () => {
    const result = Assessments.Services.InterestBand.from(mocks.interestProbability.likely);

    expect(result).toEqual(Assessments.VO.InterestBandEnum.likely);
  });

  test("maybe - below likely", () => {
    const result = Assessments.Services.InterestBand.from(mocks.interestProbability.belowLikely);

    expect(result).toEqual(Assessments.VO.InterestBandEnum.maybe);
  });

  test("maybe", () => {
    const result = Assessments.Services.InterestBand.from(mocks.interestProbability.maybe);

    expect(result).toEqual(Assessments.VO.InterestBandEnum.maybe);
  });

  test("unlikely - below maybe", () => {
    const result = Assessments.Services.InterestBand.from(mocks.interestProbability.belowMaybe);

    expect(result).toEqual(Assessments.VO.InterestBandEnum.unlikely);
  });

  test("unlikely", () => {
    const result = Assessments.Services.InterestBand.from(mocks.interestProbability.unlikely);

    expect(result).toEqual(Assessments.VO.InterestBandEnum.unlikely);
  });
});
