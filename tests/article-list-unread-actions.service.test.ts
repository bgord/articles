import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleListUnreadActions", () => {
  test("no sources", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionAvailable });
  });

  test("source - same host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full, mocks.sourceUrl],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionUnavailable });
  });

  test("source - another host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionAvailable });
  });
});
