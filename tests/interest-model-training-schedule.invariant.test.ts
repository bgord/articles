import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Assessments from "+assessments";

describe("InterestModelTrainingSchedule", () => {
  test("passes - sunday 03:00 UTC", () => {
    const config = {
      timestamp: tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-05T03:00:00Z")).ms,
    };

    expect(Assessments.Invariants.InterestModelTrainingSchedule.passes(config)).toEqual(true);
  });

  test("passes - sunday 03:59 UTC", () => {
    const config = {
      timestamp: tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-05T03:59:00Z")).ms,
    };

    expect(Assessments.Invariants.InterestModelTrainingSchedule.passes(config)).toEqual(true);
  });

  test("fails - sunday 02:00 UTC", () => {
    const config = {
      timestamp: tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-05T02:00:00Z")).ms,
    };

    expect(Assessments.Invariants.InterestModelTrainingSchedule.passes(config)).toEqual(false);
  });

  test("fails - sunday 04:00 UTC", () => {
    const config = {
      timestamp: tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-05T04:00:00Z")).ms,
    };

    expect(Assessments.Invariants.InterestModelTrainingSchedule.passes(config)).toEqual(false);
  });

  test("fails - monday 03:00 UTC", () => {
    const config = {
      timestamp: tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-06T03:00:00Z")).ms,
    };

    expect(Assessments.Invariants.InterestModelTrainingSchedule.passes(config)).toEqual(false);
  });

  test("enforce - throws", () => {
    const config = {
      timestamp: tools.Timestamp.fromInstant(Temporal.Instant.from("2025-01-06T03:00:00Z")).ms,
    };

    expect(() => Assessments.Invariants.InterestModelTrainingSchedule.enforce(config)).toThrow(
      Assessments.Invariants.InterestModelTrainingSchedule.error,
    );
  });
});
