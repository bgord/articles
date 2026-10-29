import * as tools from "@bgord/tools";
import { SourceStatsWindow } from "./source-stats-window";

export type SourceClickbaitCounts = {
  assessed: tools.IntegerNonNegativeType;
  clickbait: tools.IntegerNonNegativeType;
};

export type SourceClickbaitView = {
  value: tools.IntegerNonNegativeType | null;
  clickbait: tools.IntegerNonNegativeType;
  assessed: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export class SourceClickbait {
  constructor(private readonly counts: SourceClickbaitCounts) {}

  assessed(): tools.IntegerNonNegativeType {
    return this.counts.assessed;
  }

  clickbait(): tools.IntegerNonNegativeType {
    return this.counts.clickbait;
  }

  value(): tools.IntegerNonNegativeType | null {
    if (this.assessed() === 0) return null;

    return tools.Int.nonNegative(tools.Percentage.of(this.clickbait(), this.assessed()));
  }

  view(): SourceClickbaitView {
    return {
      value: this.value(),
      clickbait: this.clickbait(),
      assessed: this.assessed(),
      window: tools.Int.positive(SourceStatsWindow.DURATION.days),
    };
  }
}
