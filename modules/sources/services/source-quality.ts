import * as tools from "@bgord/tools";

export type SourceArticleCounts = {
  total: tools.IntegerNonNegativeType;
  unread: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  delivered: tools.IntegerNonNegativeType;
};

export type SourceQualityView = { value: tools.IntegerNonNegativeType | null; alarming: boolean };

export type SourceCounts = {
  kept: tools.IntegerNonNegativeType;
  considered: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export class SourceQuality {
  static readonly WINDOW = tools.Duration.Days(90);

  static readonly ALARM_CONSIDERED_THRESHOLD = 10;

  constructor(private readonly articles: SourceArticleCounts) {}

  kept(): tools.IntegerNonNegativeType {
    return tools.Int.nonNegative(this.articles.read + this.articles.delivered);
  }

  considered(): tools.IntegerNonNegativeType {
    return tools.Int.nonNegative(this.articles.total - this.articles.unread);
  }

  value(): tools.IntegerNonNegativeType | null {
    if (this.considered() === 0) return null;

    return tools.Int.nonNegative(tools.Percentage.of(this.kept(), this.considered()));
  }

  isAlarming(): boolean {
    return this.considered() >= SourceQuality.ALARM_CONSIDERED_THRESHOLD && this.kept() === 0;
  }

  view(): SourceQualityView {
    return { value: this.value(), alarming: this.isAlarming() };
  }

  counts(): SourceCounts {
    return {
      kept: this.kept(),
      considered: this.considered(),
      window: tools.Int.positive(SourceQuality.WINDOW.days),
    };
  }
}
