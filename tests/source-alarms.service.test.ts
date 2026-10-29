import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceAlarms", () => {
  test("from - happy path", () => {
    const failing = new Sources.Services.SourceFailingAlarmRule(mocks.T0, mocks.sourceCrawlFailure);
    const unkept = new Sources.Services.SourceUnkeptAlarmRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed),
    );

    expect(Sources.Services.SourceAlarms.from([failing, unkept])).toEqual([
      mocks.sourceFailingAlarm,
      mocks.sourceUnkeptAlarm,
    ]);
  });

  test("from - happy path - rule order", () => {
    const failing = new Sources.Services.SourceFailingAlarmRule(mocks.T0, mocks.sourceCrawlFailure);
    const unkept = new Sources.Services.SourceUnkeptAlarmRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed),
    );

    expect(Sources.Services.SourceAlarms.from([unkept, failing])).toEqual([
      mocks.sourceUnkeptAlarm,
      mocks.sourceFailingAlarm,
    ]);
  });

  test("from - happy path - partial", () => {
    const failing = new Sources.Services.SourceFailingAlarmRule(mocks.T0, null);
    const unkept = new Sources.Services.SourceUnkeptAlarmRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed),
    );

    expect(Sources.Services.SourceAlarms.from([failing, unkept])).toEqual([mocks.sourceUnkeptAlarm]);
  });

  test("from - no alarms", () => {
    const failing = new Sources.Services.SourceFailingAlarmRule(mocks.T0, null);
    const unkept = new Sources.Services.SourceUnkeptAlarmRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCounts),
    );

    expect(Sources.Services.SourceAlarms.from([failing, unkept])).toEqual([]);
  });
});
