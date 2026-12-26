import type * as tools from "@bgord/tools";
import { SourceAlarmClickbaitHeavyRule } from "./source-alarm-clickbait-heavy";
import { SourceAlarmFailingRule, type SourceCrawlFailureRecord } from "./source-alarm-failing";
import { SourceAlarmUnkeptRule } from "./source-alarm-unkept";
import { type SourceAlarm, SourceAlarms } from "./source-alarms";
import { SourceCadence, type SourceCadenceView } from "./source-cadence";
import { SourceClickbait, type SourceClickbaitCounts, type SourceClickbaitView } from "./source-clickbait";
import { type SourceArticleCounts, SourceQuality, type SourceQualityView } from "./source-quality";

export type SourceHealthFacts = {
  articles: SourceArticleCounts;
  clickbait: SourceClickbaitCounts;
  recent: tools.IntegerNonNegativeType;
  lastAddedAt: tools.TimestampValueType | null;
  failure: SourceCrawlFailureRecord | null;
};

export type SourceHealthView = {
  quality: SourceQualityView;
  cadence: SourceCadenceView;
  clickbait: SourceClickbaitView;
  alarms: Array<SourceAlarm>;
};

export class SourceHealth {
  constructor(
    private readonly facts: SourceHealthFacts,
    private readonly now: tools.Timestamp,
  ) {}

  view(): SourceHealthView {
    const quality = new SourceQuality(this.facts.articles);
    const clickbait = new SourceClickbait(this.facts.clickbait);

    return {
      quality: quality.view(),
      cadence: SourceCadence.view(this.facts.recent, this.facts.lastAddedAt),
      clickbait: clickbait.view(),
      alarms: SourceAlarms.from([
        new SourceAlarmFailingRule(this.now, this.facts.failure),
        new SourceAlarmUnkeptRule(quality),
        new SourceAlarmClickbaitHeavyRule(clickbait),
      ]),
    };
  }
}
