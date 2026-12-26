import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceHealth", () => {
  test("view - happy path", () => {
    const health = new Sources.Services.SourceHealth(
      {
        articles: mocks.sourceArticleCounts,
        clickbait: mocks.sourceClickbaitCountsEmpty,
        recent: mocks.sourceRecent.single,
        lastAddedAt: mocks.T0.ms,
        failure: null,
      },
      mocks.T0,
    );

    expect(health.view()).toEqual({
      quality: {
        value: tools.Int.nonNegative(50),
        kept: tools.Int.nonNegative(4),
        considered: tools.Int.nonNegative(8),
        window: tools.Int.positive(90),
      },
      cadence: {
        value: Sources.VO.SourceCadenceEnum.occasional,
        recent: mocks.sourceRecent.single,
        window: tools.Int.positive(30),
      },
      clickbait: {
        value: null,
        clickbait: tools.Int.nonNegative(0),
        assessed: tools.Int.nonNegative(0),
        window: tools.Int.positive(90),
      },
      alarms: [],
    });
  });

  test("view - all alarms", () => {
    const health = new Sources.Services.SourceHealth(
      {
        articles: mocks.sourceArticleCountsAllDismissed,
        clickbait: mocks.sourceClickbaitCounts,
        recent: mocks.sourceRecent.single,
        lastAddedAt: mocks.T0.ms,
        failure: mocks.sourceCrawlFailure,
      },
      mocks.T0,
    );

    expect(health.view().alarms).toEqual([
      mocks.sourceAlarmFailing,
      mocks.sourceAlarmUnkept,
      mocks.sourceAlarmClickbaitHeavy,
    ]);
  });
});
