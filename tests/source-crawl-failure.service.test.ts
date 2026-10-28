import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceCrawlFailure", () => {
  test("isAlarming - happy path", () => {
    const failure = new Sources.Services.SourceCrawlFailure(mocks.T0, mocks.sourceCrawlFailure);

    expect(failure.isAlarming()).toEqual(true);
  });

  test("isAlarming - happy path - at threshold", () => {
    const failure = new Sources.Services.SourceCrawlFailure(mocks.T0, mocks.sourceCrawlFailureAtThreshold);

    expect(failure.isAlarming()).toEqual(true);
  });

  test("isAlarming - below threshold", () => {
    const failure = new Sources.Services.SourceCrawlFailure(mocks.T0, mocks.sourceCrawlFailureBelowThreshold);

    expect(failure.isAlarming()).toEqual(false);
  });

  test("isAlarming - not failing", () => {
    const failure = new Sources.Services.SourceCrawlFailure(mocks.T0, null);

    expect(failure.isAlarming()).toEqual(false);
  });

  test("view - happy path", () => {
    const failure = new Sources.Services.SourceCrawlFailure(mocks.T0, mocks.sourceCrawlFailure);

    expect(failure.view()).toEqual({ ...mocks.sourceCrawlFailure, alarming: true });
  });

  test("view - not failing", () => {
    const failure = new Sources.Services.SourceCrawlFailure(mocks.T0, null);

    expect(failure.view()).toEqual(null);
  });
});
