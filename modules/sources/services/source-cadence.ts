import type * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";

export class SourceCadence {
  static from(
    recent: tools.IntegerNonNegativeType,
    lastAddedAt: tools.TimestampValueType | null,
  ): VO.SourceCadenceEnum {
    if (recent === 0) return lastAddedAt === null ? VO.SourceCadenceEnum.empty : VO.SourceCadenceEnum.silent;

    const perDay = recent / VO.SourceRecentWindow.days;
    const perWeek = perDay * 7;

    if (perDay >= 3) return VO.SourceCadenceEnum.several_daily;
    if (perDay >= 1) return VO.SourceCadenceEnum.daily;

    if (perWeek >= 2) return VO.SourceCadenceEnum.few_weekly;
    if (perWeek >= 1) return VO.SourceCadenceEnum.weekly;

    return VO.SourceCadenceEnum.occasional;
  }
}
