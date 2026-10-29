import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceClickbait", () => {
  test("assessed - happy path", () => {
    const clickbait = new Sources.Services.SourceClickbait(mocks.sourceClickbaitCounts);

    expect(clickbait.assessed()).toEqual(tools.Int.nonNegative(8));
  });

  test("value - happy path", () => {
    const clickbait = new Sources.Services.SourceClickbait(mocks.sourceClickbaitCounts);

    expect(clickbait.value()).toEqual(tools.Int.nonNegative(50));
  });

  test("value - happy path - rounded", () => {
    const clickbait = new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsRounded);

    expect(clickbait.value()).toEqual(tools.Int.nonNegative(33));
  });

  test("value - nothing assessed", () => {
    const clickbait = new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsEmpty);

    expect(clickbait.value()).toEqual(null);
  });

  test("view - happy path", () => {
    const clickbait = new Sources.Services.SourceClickbait(mocks.sourceClickbaitCounts);

    expect(clickbait.view()).toEqual({
      value: tools.Int.nonNegative(50),
      clickbait: tools.Int.nonNegative(4),
      assessed: tools.Int.nonNegative(8),
      window: tools.Int.positive(90),
    });
  });

  test("view - nothing assessed", () => {
    const clickbait = new Sources.Services.SourceClickbait(mocks.sourceClickbaitCountsEmpty);

    expect(clickbait.view()).toEqual({
      value: null,
      clickbait: tools.Int.nonNegative(0),
      assessed: tools.Int.nonNegative(0),
      window: tools.Int.positive(90),
    });
  });
});
