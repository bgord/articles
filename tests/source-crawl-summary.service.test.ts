import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";

describe("SourceCrawlSummary", () => {
  test("view - happy path", () => {
    const summary = new Sources.Services.SourceCrawlSummary(5, 4);
    summary.recordAdded();
    summary.recordRejected();
    summary.recordRejected();
    summary.recordFailed();

    const view = summary.view();

    expect(view).toEqual({ fetched: 5, inWindow: 4, added: 1, rejected: 2, failed: 1 });
  });

  test("view - nothing recorded", () => {
    const summary = new Sources.Services.SourceCrawlSummary(0, 0);

    const view = summary.view();

    expect(view).toEqual({ fetched: 0, inWindow: 0, added: 0, rejected: 0, failed: 0 });
  });
});
