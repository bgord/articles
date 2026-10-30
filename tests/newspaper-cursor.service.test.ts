import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import { NewspaperCursor } from "+app/services/newspaper-cursor";
import * as mocks from "./mocks";

describe("NewspaperCursor", () => {
  test("happy path", () => {
    expect(v.safeParse(NewspaperCursor, { createdAt: mocks.T0.ms, id: mocks.newspaperId }).success).toEqual(
      true,
    );
  });

  test("rejects non-object", () => {
    expect(() => v.parse(NewspaperCursor, "cursor")).toThrow("newspaper.cursor.invalid");
  });

  test("rejects missing createdAt", () => {
    expect(() => v.parse(NewspaperCursor, { id: mocks.newspaperId })).toThrow("newspaper.cursor.invalid");
  });

  test("rejects missing id", () => {
    expect(() => v.parse(NewspaperCursor, { createdAt: mocks.T0.ms })).toThrow("newspaper.cursor.invalid");
  });

  test("rejects invalid createdAt", () => {
    expect(() => v.parse(NewspaperCursor, { createdAt: "2025-01-01", id: mocks.newspaperId })).toThrow(
      "timestamp.type",
    );
  });

  test("rejects invalid id", () => {
    expect(() => v.parse(NewspaperCursor, { createdAt: mocks.T0.ms, id: "invalid" })).toThrow("uuid.type");
  });
});
