import { describe, expect, test } from "bun:test";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("SourceAddAvailability", () => {
  test("no sources", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      sourceUrls: [],
      hostsWithoutFeed: [],
    });

    expect(availability.for(mocks.articleUrl.host())).toEqual(mocks.actionAvailable);
  });

  test("source - same host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full, mocks.sourceUrl],
      hostsWithoutFeed: [],
    });

    expect(availability.for(mocks.articleUrl.host())).toEqual(mocks.actionUnavailable);
  });

  test("source - another host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      sourceUrls: [mocks.articleListSourceRssAnotherHost.url.full],
      hostsWithoutFeed: [],
    });

    expect(availability.for(mocks.articleUrl.host())).toEqual(mocks.actionAvailable);
  });

  test("without feed - same host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      sourceUrls: [],
      hostsWithoutFeed: [mocks.articleListSourceRssAnotherHost.url.host, mocks.sourceUrlParts.host],
    });

    expect(availability.for(mocks.articleUrl.host())).toEqual(mocks.actionUnavailable);
  });

  test("without feed - another host", () => {
    const availability = new Sources.Services.SourceAddAvailability({
      sourceUrls: [],
      hostsWithoutFeed: [mocks.articleListSourceRssAnotherHost.url.host],
    });

    expect(availability.for(mocks.articleUrl.host())).toEqual(mocks.actionAvailable);
  });
});
