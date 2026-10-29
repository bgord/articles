import * as tools from "@bgord/tools";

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
  static readonly WINDOW = tools.Duration.Days(90);

  constructor(private readonly articles: SourceClickbaitCounts) {}

  assessed(): tools.IntegerNonNegativeType {
    return this.articles.assessed;
  }

  value(): tools.IntegerNonNegativeType | null {
    if (this.articles.assessed === 0) return null;

    return tools.Int.nonNegative(tools.Percentage.of(this.articles.clickbait, this.articles.assessed));
  }

  view(): SourceClickbaitView {
    return {
      value: this.value(),
      clickbait: this.articles.clickbait,
      assessed: this.articles.assessed,
      window: tools.Int.positive(SourceClickbait.WINDOW.days),
    };
  }
}
