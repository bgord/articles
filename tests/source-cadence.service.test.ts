import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCadence", () => {
  test("empty", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.none, null);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.empty);
  });

  test("silent", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.none, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.silent);
  });

  test("several_daily", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.severalDaily, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.several_daily);
  });

  test("several_daily - above", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.aboveSeveralDaily, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.several_daily);
  });

  test("daily - below several_daily", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.belowSeveralDaily, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.daily);
  });

  test("daily", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.daily, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.daily);
  });

  test("few_weekly - below daily", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.belowDaily, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.few_weekly);
  });

  test("few_weekly", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.fewWeekly, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.few_weekly);
  });

  test("weekly - below few_weekly", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.belowFewWeekly, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.weekly);
  });

  test("weekly", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.weekly, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.weekly);
  });

  test("occasional - below weekly", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.belowWeekly, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.occasional);
  });

  test("occasional", () => {
    const result = Sources.Services.SourceCadence.from(mocks.sourceRecent.single, mocks.T0.ms);

    expect(result).toEqual(Sources.VO.SourceCadenceEnum.occasional);
  });

  test("isRare - weekly", () => {
    const result = Sources.Services.SourceCadence.isRare(Sources.VO.SourceCadenceEnum.weekly);

    expect(result).toEqual(false);
  });

  test("isRare - occasional", () => {
    const result = Sources.Services.SourceCadence.isRare(Sources.VO.SourceCadenceEnum.occasional);

    expect(result).toEqual(true);
  });

  test("isRare - silent", () => {
    const result = Sources.Services.SourceCadence.isRare(Sources.VO.SourceCadenceEnum.silent);

    expect(result).toEqual(true);
  });

  test("view - happy path", () => {
    const result = Sources.Services.SourceCadence.view(mocks.sourceRecent.single, mocks.T0.ms);

    expect(result).toEqual({
      value: Sources.VO.SourceCadenceEnum.occasional,
      recent: mocks.sourceRecent.single,
      window: tools.Int.positive(30),
    });
  });
});
