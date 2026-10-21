import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Notifications from "+notifications";

const at = (iso: string) => ({ timestamp: tools.Timestamp.fromInstant(Temporal.Instant.from(iso)).ms });

describe("UnreadReminderSchedule", () => {
  test("passes - 07:00 UTC", () => {
    expect(Notifications.Invariants.UnreadReminderSchedule.passes(at("2025-01-06T07:00:00Z"))).toEqual(true);
  });

  test("passes - 07:59 UTC", () => {
    expect(Notifications.Invariants.UnreadReminderSchedule.passes(at("2025-01-06T07:59:00Z"))).toEqual(true);
  });

  test("passes - sunday 07:00 UTC", () => {
    expect(Notifications.Invariants.UnreadReminderSchedule.passes(at("2025-01-05T07:00:00Z"))).toEqual(true);
  });

  test("fails - 06:00 UTC", () => {
    expect(Notifications.Invariants.UnreadReminderSchedule.passes(at("2025-01-06T06:00:00Z"))).toEqual(false);
  });

  test("fails - 08:00 UTC", () => {
    expect(Notifications.Invariants.UnreadReminderSchedule.passes(at("2025-01-06T08:00:00Z"))).toEqual(false);
  });

  test("enforce - throws", () => {
    expect(() => Notifications.Invariants.UnreadReminderSchedule.enforce(at("2025-01-06T08:00:00Z"))).toThrow(
      Notifications.Invariants.UnreadReminderSchedule.error,
    );
  });
});
