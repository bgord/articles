import { describe, expect, test } from "bun:test";
import { EventUpcaster } from "+infra/tools/event-upcaster";
import * as mocks from "./mocks";

describe("EventUpcaster", () => {
  test("NEWSPAPER_FAILED_EVENT - v1 to v2", () => {
    const event = EventUpcaster.upcast(mocks.GenericNewspaperFailedEventV1);

    expect(event).toEqual(mocks.GenericNewspaperFailedEvent);
  });

  test("ARTICLE_ADDED_EVENT - v1 to v2", () => {
    const event = EventUpcaster.upcast(mocks.GenericArticleAddedEventV1);

    expect(event).toEqual(mocks.GenericArticleAddedEvent);
  });

  test("ARTICLE_ADDED_EVENT - v1 to v2 - video", () => {
    const event = EventUpcaster.upcast(mocks.GenericArticleAddedYoutubeEventV1);

    expect(event).toEqual(mocks.GenericArticleAddedYoutubeEvent);
  });
});
