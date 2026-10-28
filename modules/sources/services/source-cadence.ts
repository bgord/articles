import * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";

export type SourceCadenceView = {
  value: VO.SourceCadenceEnum;
  recent: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export class SourceCadence {
  static readonly WINDOW = tools.Duration.Days(30);

  static from(
    recent: tools.IntegerNonNegativeType,
    lastAddedAt: tools.TimestampValueType | null,
  ): VO.SourceCadenceEnum {
    if (recent === 0) return lastAddedAt === null ? VO.SourceCadenceEnum.empty : VO.SourceCadenceEnum.silent;

    const perDay = recent / SourceCadence.WINDOW.days;
    const perWeek = perDay * 7;

    if (perDay >= 3) return VO.SourceCadenceEnum.several_daily;
    if (perDay >= 1) return VO.SourceCadenceEnum.daily;

    // Stryker disable next-line EqualityOperator: perWeek is never exactly 2 for an integer count over the window
    if (perWeek >= 2) return VO.SourceCadenceEnum.few_weekly;
    // Stryker disable next-line EqualityOperator: perWeek is never exactly 1 for an integer count over the window
    if (perWeek >= 1) return VO.SourceCadenceEnum.weekly;

    return VO.SourceCadenceEnum.occasional;
  }

  static view(
    recent: tools.IntegerNonNegativeType,
    lastAddedAt: tools.TimestampValueType | null,
  ): SourceCadenceView {
    return {
      value: SourceCadence.from(recent, lastAddedAt),
      recent,
      window: tools.Int.positive(SourceCadence.WINDOW.days),
    };
  }
}
