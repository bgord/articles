import * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";
import type { SourceAlarmRule } from "./source-alarms";

export type SourceClickbaitCounts = {
  assessed: tools.IntegerNonNegativeType;
  clickbait: tools.IntegerNonNegativeType;
};

export type SourceAlarmClickbaitHeavy = {
  kind: VO.SourceAlarmKindEnum.clickbait_heavy;
  clickbait: tools.IntegerNonNegativeType;
  assessed: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export class SourceAlarmClickbaitHeavyRule implements SourceAlarmRule<SourceAlarmClickbaitHeavy> {
  static readonly WINDOW = tools.Duration.Days(90);
  static readonly ASSESSED_THRESHOLD = 10;
  static readonly SHARE_THRESHOLD = 50;

  constructor(private readonly counts: SourceClickbaitCounts) {}

  alarm(): SourceAlarmClickbaitHeavy | null {
    const { assessed, clickbait } = this.counts;

    if (assessed < SourceAlarmClickbaitHeavyRule.ASSESSED_THRESHOLD) return null;
    if (clickbait * 100 < assessed * SourceAlarmClickbaitHeavyRule.SHARE_THRESHOLD) return null;

    return {
      kind: VO.SourceAlarmKindEnum.clickbait_heavy,
      clickbait,
      assessed,
      window: tools.Int.positive(SourceAlarmClickbaitHeavyRule.WINDOW.days),
    };
  }
}
