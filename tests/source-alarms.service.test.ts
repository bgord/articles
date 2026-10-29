import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceAlarms", () => {
  test("from - happy path", () => {
    const failing = new Sources.Services.SourceAlarmFailingRule(mocks.T0, mocks.sourceCrawlFailure);
    const unkept = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed),
    );
    const clickbaitHeavy = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCounts),
    );

    expect(Sources.Services.SourceAlarms.from([failing, unkept, clickbaitHeavy])).toEqual([
      mocks.sourceAlarmFailing,
      mocks.sourceAlarmUnkept,
      mocks.sourceAlarmClickbaitHeavy,
    ]);
  });

  test("from - happy path - rule order", () => {
    const failing = new Sources.Services.SourceAlarmFailingRule(mocks.T0, mocks.sourceCrawlFailure);
    const unkept = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed),
    );
    const clickbaitHeavy = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCounts),
    );

    expect(Sources.Services.SourceAlarms.from([clickbaitHeavy, unkept, failing])).toEqual([
      mocks.sourceAlarmClickbaitHeavy,
      mocks.sourceAlarmUnkept,
      mocks.sourceAlarmFailing,
    ]);
  });

  test("from - happy path - partial", () => {
    const failing = new Sources.Services.SourceAlarmFailingRule(mocks.T0, null);
    const unkept = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed),
    );
    const clickbaitHeavy = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsShareBelowThreshold),
    );

    expect(Sources.Services.SourceAlarms.from([failing, unkept, clickbaitHeavy])).toEqual([
      mocks.sourceAlarmUnkept,
    ]);
  });

  test("from - no alarms", () => {
    const failing = new Sources.Services.SourceAlarmFailingRule(mocks.T0, null);
    const unkept = new Sources.Services.SourceAlarmUnkeptRule(
      new Sources.Services.SourceQuality(mocks.sourceArticleCounts),
    );
    const clickbaitHeavy = new Sources.Services.SourceAlarmClickbaitHeavyRule(
      new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsShareBelowThreshold),
    );

    expect(Sources.Services.SourceAlarms.from([failing, unkept, clickbaitHeavy])).toEqual([]);
  });
});
