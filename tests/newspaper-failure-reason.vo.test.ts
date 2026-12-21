import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Newspapers from "+newspapers";

describe("NewspaperFailureReason", () => {
  test("happy path", () => {
    expect(v.safeParse(Newspapers.VO.NewspaperFailureReason, "newspaper.failed").success).toEqual(true);
  });

  test("rejects invalid", () => {
    expect(() => v.parse(Newspapers.VO.NewspaperFailureReason, "invalid")).toThrow(
      "newspaper.failure.reason.invalid",
    );
  });
});
