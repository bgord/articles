import * as tools from "@bgord/tools";

export type SourceArticleCounts = {
  total: tools.IntegerNonNegativeType;
  unread: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  delivered: tools.IntegerNonNegativeType;
};

export class SourceQuality {
  static readonly ALARM_RECENT_THRESHOLD = 10;

  constructor(private readonly counts: SourceArticleCounts) {}

  value(): tools.IntegerNonNegativeType | null {
    const considered = this.counts.total - this.counts.unread;

    if (considered === 0) return null;

    return tools.Int.nonNegative(tools.Percentage.of(this.counts.read + this.counts.delivered, considered));
  }

  isAlarming(recent: tools.IntegerNonNegativeType): boolean {
    return this.value() === 0 && recent > SourceQuality.ALARM_RECENT_THRESHOLD;
  }
}
