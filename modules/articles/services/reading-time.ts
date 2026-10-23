import * as tools from "@bgord/tools";

export class ReadingTime {
  static readonly WORDS_PER_MINUTE = 250;

  private static readonly rounding = new tools.RoundingUpStrategy();

  static minutes(text: string): tools.IntegerPositiveType {
    // Stryker disable next-line Regex: split(/\s/) yields the same words once the empty strings are filtered out
    const words = text.split(/\s+/).filter((word) => word.length > 0).length;

    return tools.Int.positive(Math.max(1, ReadingTime.rounding.round(words / ReadingTime.WORDS_PER_MINUTE)));
  }
}
