import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceAddAvailability", () => {
  test("no sources", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      host: mocks.articleUrl.host(),
      sourceUrls: [],
      hostsWithoutFeed: [],
    });

    expect(availability.calculate()).toEqual(mocks.actionAvailable);
  });

  test("source - same host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      host: mocks.articleUrl.host(),
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full, mocks.sourceUrl],
      hostsWithoutFeed: [],
    });

    expect(availability.calculate()).toEqual(mocks.actionUnavailable);
  });

  test("source - another host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      host: mocks.articleUrl.host(),
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full],
      hostsWithoutFeed: [],
    });

    expect(availability.calculate()).toEqual(mocks.actionAvailable);
  });

  test("without feed - same host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      host: mocks.articleUrl.host(),
      sourceUrls: [],
      hostsWithoutFeed: [
        mocks.articleListSourceRssAnotherHost.url.host,
        mocks.articleUnreadListItem.homepage.host,
      ],
    });

    expect(availability.calculate()).toEqual(mocks.actionUnavailable);
  });

  test("without feed - another host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      host: mocks.articleUrl.host(),
      sourceUrls: [],
      hostsWithoutFeed: [mocks.articleListSourceRssAnotherHost.url.host],
    });

    expect(availability.calculate()).toEqual(mocks.actionAvailable);
  });
});
