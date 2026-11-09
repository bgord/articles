import * as tools from "@bgord/tools";

export class StatisticsVisitDetector {
  static readonly WINDOW = tools.Duration.Minutes(15);

  constructor(
    private readonly lastAppOpenedAt: tools.Timestamp | null,
    private readonly appOpenedAt: tools.Timestamp,
  ) {}

  startsVisit(): boolean {
    if (!this.lastAppOpenedAt) return true;

    return this.appOpenedAt.isAfterOrEqual(this.lastAppOpenedAt.add(StatisticsVisitDetector.WINDOW));
  }

  nextLastAppOpenedAt(): tools.Timestamp {
    return this.appOpenedAt;
  }
}
