import * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";
import type { SourceAlarmRule } from "./source-alarms";
import type { SourceClickbait } from "./source-clickbait";
import { SourceStatsWindow } from "./source-stats-window";

export type SourceAlarmClickbaitHeavy = {
  kind: VO.SourceAlarmKindEnum.clickbait_heavy;
  clickbait: tools.IntegerNonNegativeType;
  assessed: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export class SourceAlarmClickbaitHeavyRule implements SourceAlarmRule<SourceAlarmClickbaitHeavy> {
  static readonly ASSESSED_THRESHOLD = 10;
  static readonly SHARE_THRESHOLD = 50;

  constructor(private readonly clickbait: SourceClickbait) {}

  alarm(): SourceAlarmClickbaitHeavy | null {
    const assessed = this.clickbait.assessed();
    const clickbait = this.clickbait.clickbait();

    if (assessed < SourceAlarmClickbaitHeavyRule.ASSESSED_THRESHOLD) return null;
    if (clickbait * 100 < assessed * SourceAlarmClickbaitHeavyRule.SHARE_THRESHOLD) return null;

    return {
      kind: VO.SourceAlarmKindEnum.clickbait_heavy,
      clickbait,
      assessed,
      window: tools.Int.positive(SourceStatsWindow.DURATION.days),
    };
  }
}
