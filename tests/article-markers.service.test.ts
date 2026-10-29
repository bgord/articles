import { describe, expect, test } from "bun:test";
import { ArticleMarkerEnum, ArticleMarkers } from "+app/services/article-markers";
import * as mocks from "./mocks";

describe("ArticleMarkers", () => {
  test("happy path - none", () => {
    const result = ArticleMarkers.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleUnreadItemWithoutClickbait.assessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual([]);
  });

  test("happy path - clickbait", () => {
    const result = ArticleMarkers.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleUnreadItem.assessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual([ArticleMarkerEnum.clickbait]);
  });

  test("happy path - rare_source", () => {
    const result = ArticleMarkers.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleUnreadItemWithoutClickbait.assessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual([ArticleMarkerEnum.rare_source]);
  });

  test("happy path - rare_source - not rare", () => {
    const result = ArticleMarkers.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleUnreadItemWithoutClickbait.assessments,
      rareSources: new Set(),
    });

    expect(result).toEqual([]);
  });

  test("happy path - both", () => {
    const result = ArticleMarkers.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleUnreadItem.assessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual([ArticleMarkerEnum.clickbait, ArticleMarkerEnum.rare_source]);
  });
});
