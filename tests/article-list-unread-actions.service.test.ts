import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleListUnreadActions", () => {
  test("no sources", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [],
      hostsWithoutFeed: [],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionAvailable });
  });

  test("source - same host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full, mocks.sourceUrl],
      hostsWithoutFeed: [],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionUnavailable });
  });

  test("source - another host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full],
      hostsWithoutFeed: [],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionAvailable });
  });

  test("without feed - same host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [],
      hostsWithoutFeed: [
        mocks.articleListSourceRssAnotherHost.url.host,
        mocks.articleUnreadListItem.homepage.host,
      ],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionUnavailable });
  });

  test("without feed - another host", () => {
    const actions = new Articles.Services.ArticleListUnreadActions({
      url: mocks.articleUrl.get(),
      sourceUrls: [],
      hostsWithoutFeed: [mocks.articleListSourceRssAnotherHost.url.host],
    });

    expect(actions.calculate()).toEqual({ sourceAdd: mocks.actionAvailable });
  });
});
