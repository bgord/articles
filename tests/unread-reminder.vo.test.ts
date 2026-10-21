import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Preferences from "+preferences";

describe("UnreadReminder", () => {
  test("happy path", () => {
    expect(v.safeParse(Preferences.VO.UnreadReminder, "on").success).toEqual(true);
  });

  test("rejects invalid", () => {
    expect(() => v.parse(Preferences.VO.UnreadReminder, "invalid")).toThrow("unread.reminder.invalid");
  });
});
