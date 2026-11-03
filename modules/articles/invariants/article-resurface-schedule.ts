import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";

class ArticleResurfaceScheduleError extends Error {}

type ArticleResurfaceScheduleConfigType = { timestamp: tools.TimestampValueType };

class ArticleResurfaceScheduleFactory extends bg.Invariant<ArticleResurfaceScheduleConfigType> {
  passes(config: ArticleResurfaceScheduleConfigType) {
    return tools.Hour.fromTimestampValue(config.timestamp).equals(tools.Hour.fromNumber(6));
  }

  // Stryker disable next-line StringLiteral
  message = "article.resurface.schedule";
  error = ArticleResurfaceScheduleError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const ArticleResurfaceSchedule = new ArticleResurfaceScheduleFactory();
