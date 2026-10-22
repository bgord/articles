import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Preferences from "+preferences";

describe("NewspaperDeliveryEmail", () => {
  test("happy path", () => {
    expect(v.safeParse(Preferences.VO.NewspaperDeliveryEmail, "reader@kindle.com").success).toEqual(true);
  });

  test("happy path - max length", () => {
    expect(
      v.safeParse(Preferences.VO.NewspaperDeliveryEmail, `${"a".repeat(64)}@${"b".repeat(185)}.com`).success,
    ).toEqual(true);
  });

  test("rejects non-string - null", () => {
    expect(() => v.parse(Preferences.VO.NewspaperDeliveryEmail, null)).toThrow(
      "newspaper.delivery.email.type",
    );
  });

  test("rejects non-string - number", () => {
    expect(() => v.parse(Preferences.VO.NewspaperDeliveryEmail, 2024)).toThrow(
      "newspaper.delivery.email.type",
    );
  });

  test("rejects empty", () => {
    expect(() => v.parse(Preferences.VO.NewspaperDeliveryEmail, "")).toThrow(
      "newspaper.delivery.email.invalid",
    );
  });

  test("rejects not an email", () => {
    expect(() => v.parse(Preferences.VO.NewspaperDeliveryEmail, "reader")).toThrow(
      "newspaper.delivery.email.invalid",
    );
  });

  test("rejects too long", () => {
    expect(() =>
      v.parse(Preferences.VO.NewspaperDeliveryEmail, `${"a".repeat(64)}@${"b".repeat(186)}.com`),
    ).toThrow("newspaper.delivery.email.invalid");
  });
});
