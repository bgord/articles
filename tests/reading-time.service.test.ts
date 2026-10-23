import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ReadingTime", () => {
  test("happy path", () => {
    expect(Articles.Services.ReadingTime.minutes(mocks.readingTimeText)).toEqual(tools.Int.positive(3));
  });

  test("happy path - exact", () => {
    expect(Articles.Services.ReadingTime.minutes(mocks.readingTimeTextExact)).toEqual(tools.Int.positive(1));
  });

  test("happy path - short", () => {
    expect(Articles.Services.ReadingTime.minutes(mocks.readingTimeTextShort)).toEqual(tools.Int.positive(1));
  });

  test("happy path - blank", () => {
    expect(Articles.Services.ReadingTime.minutes(mocks.readingTimeTextBlank)).toEqual(tools.Int.positive(1));
  });
});
