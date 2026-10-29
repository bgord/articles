import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceAlarmFailingRule", () => {
  test("alarm - happy path", () => {
    const rule = new Sources.Services.SourceAlarmFailingRule(mocks.T0, mocks.sourceCrawlFailure);

    expect(rule.alarm()).toEqual(mocks.sourceAlarmFailing);
  });

  test("alarm - happy path - at threshold", () => {
    const rule = new Sources.Services.SourceAlarmFailingRule(mocks.T0, mocks.sourceCrawlFailureAtThreshold);

    expect(rule.alarm()).toEqual({
      kind: Sources.VO.SourceAlarmKindEnum.failing,
      ...mocks.sourceCrawlFailureAtThreshold,
    });
  });

  test("alarm - below threshold", () => {
    const rule = new Sources.Services.SourceAlarmFailingRule(
      mocks.T0,
      mocks.sourceCrawlFailureBelowThreshold,
    );

    expect(rule.alarm()).toEqual(null);
  });

  test("alarm - not failing", () => {
    const rule = new Sources.Services.SourceAlarmFailingRule(mocks.T0, null);

    expect(rule.alarm()).toEqual(null);
  });
});
