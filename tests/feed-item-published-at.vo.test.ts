import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Sources from "+sources";
import * as mocks from "./mocks";

describe("FeedItemPublishedAt", () => {
  test("happy path - rfc 822", () => {
    expect(v.parse(Sources.VO.FeedItemPublishedAt, "Tue, 01 Oct 2024 10:00:00 GMT")).toEqual(
      mocks.sourceFeedItemPublishedAt,
    );
  });

  test("happy path - rfc 3339", () => {
    expect(v.parse(Sources.VO.FeedItemPublishedAt, "2024-10-01T12:00:00+02:00")).toEqual(
      mocks.sourceFeedItemPublishedAt,
    );
  });

  test("rejects non-string", () => {
    expect(() => v.parse(Sources.VO.FeedItemPublishedAt, 1727776800000)).toThrow(
      "source.feed.item.published.at.type",
    );
  });

  test("rejects unparsable", () => {
    expect(() => v.parse(Sources.VO.FeedItemPublishedAt, "yesterday")).toThrow(
      "source.feed.item.published.at.invalid",
    );
  });

  test("rejects before epoch", () => {
    expect(() => v.parse(Sources.VO.FeedItemPublishedAt, "1969-12-31T23:59:59Z")).toThrow(
      "timestamp.invalid",
    );
  });
});
