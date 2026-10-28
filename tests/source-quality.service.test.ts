import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceQuality", () => {
  test("kept - happy path", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsDelivered);

    expect(quality.kept()).toEqual(tools.Int.nonNegative(2));
  });

  test("considered - happy path", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCounts);

    expect(quality.considered()).toEqual(tools.Int.nonNegative(8));
  });

  test("value - happy path", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCounts);

    expect(quality.value()).toEqual(tools.Int.nonNegative(50));
  });

  test("value - happy path - rounded", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsRounded);

    expect(quality.value()).toEqual(tools.Int.nonNegative(33));
  });

  test("value - happy path - rounded to zero", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsReadRoundedToZero);

    expect(quality.value()).toEqual(tools.Int.nonNegative(0));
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

    expect(quality.isAlarming()).toEqual(true);
  });

  test("isAlarming - happy path - considered at threshold", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissedAtThreshold);

    expect(quality.isAlarming()).toEqual(true);
  });

  test("isAlarming - considered below threshold", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissedBelowThreshold);

    expect(quality.isAlarming()).toEqual(false);
  });

  test("isAlarming - read rounded to zero", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsReadRoundedToZero);

    expect(quality.isAlarming()).toEqual(false);
  });

  test("isAlarming - delivered", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsDelivered);

    expect(quality.isAlarming()).toEqual(false);
  });

  test("view - happy path", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCounts);

    expect(quality.view()).toEqual({ value: tools.Int.nonNegative(50), alarming: false });
  });

  test("view - happy path - alarming", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCountsAllDismissed);

    expect(quality.view()).toEqual({ value: tools.Int.nonNegative(0), alarming: true });
  });

  test("counts - happy path", () => {
    const quality = new Sources.Services.SourceQuality(mocks.sourceArticleCounts);

    expect(quality.counts()).toEqual({
      kept: tools.Int.nonNegative(4),
      considered: tools.Int.nonNegative(8),
      window: tools.Int.positive(90),
    });
  });
});
