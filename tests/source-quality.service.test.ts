import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceQuality", () => {
  test("value - happy path", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCounts);

    expect(quality.value()).toEqual(tools.Int.nonNegative(50));
  });

  test("value - happy path - rounded", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsRounded);

    expect(quality.value()).toEqual(tools.Int.nonNegative(33));
  });

  test("value - happy path - all dismissed", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed);

    expect(quality.value()).toEqual(tools.Int.nonNegative(0));
  });

  test("value - nothing considered - all unread", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllUnread);

    expect(quality.value()).toEqual(null);
  });

  test("value - nothing considered - empty", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsEmpty);

    expect(quality.value()).toEqual(null);
  });

  test("isAlarming - happy path", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed);

    expect(quality.isAlarming(tools.Int.nonNegative(11))).toEqual(true);
  });

  test("isAlarming - recent at threshold", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed);

    expect(quality.isAlarming(tools.Int.nonNegative(10))).toEqual(false);
  });

  test("isAlarming - quality above zero", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCounts);

    expect(quality.isAlarming(tools.Int.nonNegative(11))).toEqual(false);
  });

  test("isAlarming - nothing considered", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllUnread);

    expect(quality.isAlarming(tools.Int.nonNegative(11))).toEqual(false);
  });
});
