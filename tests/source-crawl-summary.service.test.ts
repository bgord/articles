import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";

describe("SourceCrawlSummary", () => {
  test("view - happy path", () => {
    const summary = new Sources.Services.SourceCrawlSummary(5, 4);
    summary.recordAdded();
    summary.recordRejected("article.url.is.unique");
    summary.recordRejected("article.url.is.unique");
    summary.recordRejected("article.host.not.blacklisted");
    summary.recordFailed();

    const view = summary.view();

    expect(view).toEqual({
      fetched: 5,
      selected: 4,
      added: 1,
      rejected: { "article.url.is.unique": 2, "article.host.not.blacklisted": 1 },
      failed: 1,
    });
  });

  test("view - nothing recorded", () => {
    const summary = new Sources.Services.SourceCrawlSummary(0, 0);

    const view = summary.view();

    expect(view).toEqual({ fetched: 0, selected: 0, added: 0, rejected: {}, failed: 0 });
  });
});
