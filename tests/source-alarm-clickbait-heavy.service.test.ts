import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceAlarmClickbaitHeavyRule", () => {
  test("alarm - happy path", () => {
    const rule = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCounts),
    );

    expect(rule.alarm()).toEqual(mocks.sourceAlarmClickbaitHeavy);
  });

  test("alarm - happy path - at threshold", () => {
    const rule = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsAtThreshold),
    );

    expect(rule.alarm()).toEqual({
      kind: Sources.VO.SourceAlarmKindEnum.clickbait_heavy,
      clickbait: tools.Int.nonNegative(5),
      assessed: tools.Int.nonNegative(10),
      window: tools.Int.positive(90),
    });
  });

  test("alarm - assessed below threshold", () => {
    const rule = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsAssessedBelowThreshold),
    );

    expect(rule.alarm()).toEqual(null);
  });

  test("alarm - share below threshold", () => {
    const rule = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsShareBelowThreshold),
    );

    expect(rule.alarm()).toEqual(null);
  });
});
