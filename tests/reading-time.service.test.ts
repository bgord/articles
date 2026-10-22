import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Newspapers from "+newspapers";
import * as mocks from "./mocks";

describe("ReadingTime", () => {
  test("happy path", () => {
    expect(Newspapers.Services.ReadingTime.minutes(mocks.readingTimeText)).toEqual(tools.Int.positive(3));
  });

  test("happy path - exact", () => {
    expect(Newspapers.Services.ReadingTime.minutes(mocks.readingTimeTextExact)).toEqual(
      tools.Int.positive(1),
    );
  });

  test("happy path - short", () => {
    expect(Newspapers.Services.ReadingTime.minutes(mocks.readingTimeTextShort)).toEqual(
      tools.Int.positive(1),
    );
  });

  test("happy path - blank", () => {
    expect(Newspapers.Services.ReadingTime.minutes(mocks.readingTimeTextBlank)).toEqual(
      tools.Int.positive(1),
    );
  });
});
