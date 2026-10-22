import * as tools from "@bgord/tools";

export type SourceArticleCounts = {
  total: tools.IntegerNonNegativeType;
  unread: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  delivered: tools.IntegerNonNegativeType;
};

export class SourceQuality {
  static readonly WINDOW = tools.Duration.Days(90);

  static readonly ALARM_CONSIDERED_THRESHOLD = 10;

  constructor(private readonly counts: SourceArticleCounts) {}

  value(): tools.IntegerNonNegativeType | null {
    const considered = this.counts.total - this.counts.unread;

    if (considered === 0) return null;

    return tools.Int.nonNegative(tools.Percentage.of(this.counts.read + this.counts.delivered, considered));
  }

  isAlarming(): boolean {
    const considered = this.counts.total - this.counts.unread;
    const kept = this.counts.read + this.counts.delivered;

    return considered >= SourceQuality.ALARM_CONSIDERED_THRESHOLD && kept === 0;
  }
}
