import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceQualityVerdict", () => {
  test("new", () => {
    const result = Sources.Services.SourceQualityVerdict.from(null);

    expect(result).toEqual(Sources.VO.SourceQualityVerdictEnum.new);
  });

  test("high", () => {
    const result = Sources.Services.SourceQualityVerdict.from(mocks.sourceQualityValue.high);

    expect(result).toEqual(Sources.VO.SourceQualityVerdictEnum.high);
  });

  test("mid - below high", () => {
    const result = Sources.Services.SourceQualityVerdict.from(mocks.sourceQualityValue.belowHigh);

    expect(result).toEqual(Sources.VO.SourceQualityVerdictEnum.mid);
  });

  test("mid", () => {
    const result = Sources.Services.SourceQualityVerdict.from(mocks.sourceQualityValue.mid);

    expect(result).toEqual(Sources.VO.SourceQualityVerdictEnum.mid);
  });

  test("low - below mid", () => {
    const result = Sources.Services.SourceQualityVerdict.from(mocks.sourceQualityValue.belowMid);

    expect(result).toEqual(Sources.VO.SourceQualityVerdictEnum.low);
  });

  test("low", () => {
    const result = Sources.Services.SourceQualityVerdict.from(mocks.sourceQualityValue.zero);

    expect(result).toEqual(Sources.VO.SourceQualityVerdictEnum.low);
  });
});
