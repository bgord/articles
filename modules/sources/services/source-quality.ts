import * as tools from "@bgord/tools";
import { SourceStatsWindow } from "./source-stats-window";

export type SourceArticleCounts = {
  total: tools.IntegerNonNegativeType;
  unread: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  delivered: tools.IntegerNonNegativeType;
};

export type SourceQualityView = {
  value: tools.IntegerNonNegativeType | null;
  kept: tools.IntegerNonNegativeType;
  considered: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export class SourceQuality {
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

  view(): SourceQualityView {
    return {
      value: this.value(),
      kept: this.kept(),
      considered: this.considered(),
      window: tools.Int.positive(SourceStatsWindow.DURATION.days),
    };
  }
}
