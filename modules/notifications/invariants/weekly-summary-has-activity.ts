import * as bg from "@bgord/bun";
import type * as Statistics from "+statistics";

class WeeklySummaryHasActivityError extends Error {}

type WeeklySummaryHasActivityConfigType = { statistics: Statistics.Queries.WeekStatistics };

class WeeklySummaryHasActivityFactory extends bg.Invariant<WeeklySummaryHasActivityConfigType> {
  passes(config: WeeklySummaryHasActivityConfigType) {
    return Object.values(config.statistics).some((counter) => counter > 0);
  }

  // Stryker disable next-line StringLiteral
  message = "weekly.summary.has.activity";
  error = WeeklySummaryHasActivityError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const WeeklySummaryHasActivity = new WeeklySummaryHasActivityFactory();
