import * as tools from "@bgord/tools";

export class StatisticsPerDayCalculator {
  constructor(
    private readonly total: tools.IntegerNonNegativeType,
    private readonly firstDay: tools.DayIsoIdType | null,
    private readonly now: tools.Timestamp,
  ) {}

  calculate(): tools.IntegerNonNegativeType | null {
    if (!this.firstDay) return null;

    const today = tools.Day.fromTimestamp(this.now);
    const days = today.getStart().difference(tools.Day.fromIsoId(this.firstDay).getStart()).days + 1;

    return tools.Int.nonNegative(Math.round(this.total / days));
  }
}
