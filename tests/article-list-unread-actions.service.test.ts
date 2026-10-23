import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleListUnreadActions", () => {
  test("web", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      source: mocks.articleSourceWeb,
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionAvailable });
  });

  test("rss - same host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      source: mocks.articleListSourceRss,
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionUnavailable });
  });

  test("rss - another host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      source: mocks.articleListSourceRssAnotherHost,
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionAvailable });
  });
});
