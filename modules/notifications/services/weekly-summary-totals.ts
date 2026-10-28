import type * as bg from "@bgord/bun";
import type * as Statistics from "+statistics";
import type { SupportedLanguages } from "+supported-languages";
import { locales } from "./weekly-summary-locales";

type LanguagesType = (typeof SupportedLanguages)[number];
type Translate = ReturnType<typeof bg.TranslatorService.use>;
type ArticleCounter = keyof Statistics.VO.ArticleCounters;

export type WeeklySummaryTile = { value: string; label: string };

const counters: ReadonlyArray<ArticleCounter> = ["added", "opened", "read", "dismissed", "delivered"];

export class WeeklySummaryTotals {
  private readonly number: Intl.NumberFormat;

  constructor(
    private readonly week: Statistics.VO.ArticleCounters,
    private readonly t: Translate,
    language: LanguagesType,
  ) {
    this.number = new Intl.NumberFormat(locales[language], {
      maximumFractionDigits: 0,
      useGrouping: "always",
    });
  }

  tiles(): Array<WeeklySummaryTile> {
    return counters.map((counter) => ({
      value: this.number.format(this.week[counter]),
      label: this.t(`notifications.weekly_summary.${counter}.label`),
    }));
  }
}
