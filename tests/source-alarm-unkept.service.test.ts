import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceAlarmUnkeptRule", () => {
  test("alarm - happy path", () => {
    const rule = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed),
    );

    expect(rule.alarm()).toEqual(mocks.sourceAlarmUnkept);
  });

  test("alarm - happy path - considered at threshold", () => {
    const rule = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissedAtThreshold),
    );

    expect(rule.alarm()).toEqual({
      kind: Sources.VO.SourceAlarmKindEnum.unkept,
      considered: tools.Int.nonNegative(10),
      window: tools.Int.positive(90),
    });
  });

  test("alarm - considered below threshold", () => {
    const rule = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissedBelowThreshold),
    );

    expect(rule.alarm()).toEqual(null);
  });

  test("alarm - read rounded to zero", () => {
    const rule = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsReadRoundedToZero),
    );

    expect(rule.alarm()).toEqual(null);
  });

  test("alarm - delivered", () => {
    const rule = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsDelivered),
    );

    expect(rule.alarm()).toEqual(null);
  });
});
