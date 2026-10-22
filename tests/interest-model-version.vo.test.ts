import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Assessments from "+assessments";

describe("InterestModelVersion", () => {
  test("happy path", () => {
    expect(v.safeParse(Assessments.VO.InterestModelVersion, 1).success).toEqual(true);
  });

  test("rejects zero", () => {
    expect(() => v.parse(Assessments.VO.InterestModelVersion, 0)).toThrow("integer.positive.invalid");
  });

  test("rejects non-integer", () => {
    expect(() => v.parse(Assessments.VO.InterestModelVersion, 1.5)).toThrow("integer.positive.type");
  });
});
