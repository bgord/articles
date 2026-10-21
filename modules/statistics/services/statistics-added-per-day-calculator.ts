import * as tools from "@bgord/tools";

export class StatisticsAddedPerDayCalculator {
  constructor(
    private readonly added: tools.IntegerNonNegativeType,
    private readonly firstDay: tools.DayIsoIdType | null,
    private readonly now: tools.Timestamp,
  ) {}

  calculate(): tools.IntegerNonNegativeType | null {
    if (!this.firstDay) return null;

    const today = tools.Day.fromTimestamp(this.now);
    const days = today.getStart().difference(tools.Day.fromIsoId(this.firstDay).getStart()).days + 1;

    return tools.Int.nonNegative(Math.round(this.added / days));
  }
}
