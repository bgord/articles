import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("NewspaperCursor", () => {
  test("happy path", () => {
    expect(
      v.safeParse(Newspapers.VO.NewspaperCursor, { createdAt: mocks.T0.ms, id: mocks.newspaperId }).success,
    ).toEqual(true);
  });

  test("rejects non-object", () => {
    expect(() => v.parse(Newspapers.VO.NewspaperCursor, "cursor")).toThrow("newspaper.cursor.invalid");
  });

  test("rejects missing createdAt", () => {
    expect(() => v.parse(Newspapers.VO.NewspaperCursor, { id: mocks.newspaperId })).toThrow(
      "newspaper.cursor.invalid",
    );
  });

  test("rejects missing id", () => {
    expect(() => v.parse(Newspapers.VO.NewspaperCursor, { createdAt: mocks.T0.ms })).toThrow(
      "newspaper.cursor.invalid",
    );
  });

  test("rejects invalid createdAt", () => {
    expect(() =>
      v.parse(Newspapers.VO.NewspaperCursor, { createdAt: "2025-01-01", id: mocks.newspaperId }),
    ).toThrow("timestamp.type");
  });

  test("rejects invalid id", () => {
    expect(() => v.parse(Newspapers.VO.NewspaperCursor, { createdAt: mocks.T0.ms, id: "invalid" })).toThrow(
      "uuid.type",
    );
  });
});
