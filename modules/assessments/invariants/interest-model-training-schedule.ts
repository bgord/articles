import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";

class InterestModelTrainingScheduleError extends Error {}

type InterestModelTrainingScheduleConfigType = { timestamp: tools.TimestampValueType };

class InterestModelTrainingScheduleFactory extends bg.Invariant<InterestModelTrainingScheduleConfigType> {
  passes(config: InterestModelTrainingScheduleConfigType) {
    if (!tools.Weekday.fromTimestampValue(config.timestamp).isSunday()) return false;

    return tools.Hour.fromTimestampValue(config.timestamp).equals(tools.Hour.fromNumber(3));
  }

  // Stryker disable next-line StringLiteral
  message = "interest.model.training.schedule";
  error = InterestModelTrainingScheduleError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const InterestModelTrainingSchedule = new InterestModelTrainingScheduleFactory();
