import type * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";

export class SourceCadence {
  static readonly SEVERAL_DAILY_PER_DAY = 3;
  static readonly DAILY_PER_DAY = 1;
  static readonly FEW_WEEKLY_PER_WEEK = 2;
  static readonly WEEKLY_PER_WEEK = 1;

  static from(
    recent: tools.IntegerNonNegativeType,
    lastAddedAt: tools.TimestampValueType | null,
  ): VO.SourceCadenceEnum {
    if (recent === 0) return lastAddedAt === null ? VO.SourceCadenceEnum.empty : VO.SourceCadenceEnum.silent;

    const perDay = recent / VO.SourceRecentWindow.days;
    const perWeek = perDay * 7;

    if (perDay >= SourceCadence.SEVERAL_DAILY_PER_DAY) return VO.SourceCadenceEnum.several_daily;
    if (perDay >= SourceCadence.DAILY_PER_DAY) return VO.SourceCadenceEnum.daily;
    if (perWeek >= SourceCadence.FEW_WEEKLY_PER_WEEK) return VO.SourceCadenceEnum.few_weekly;
    if (perWeek >= SourceCadence.WEEKLY_PER_WEEK) return VO.SourceCadenceEnum.weekly;
    return VO.SourceCadenceEnum.occasional;
  }
}
