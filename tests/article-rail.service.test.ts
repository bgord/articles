import { describe, expect, test } from "bun:test";
import { ArticleRail } from "+app/services/article-rail";
import * as mocks from "./mocks";

describe("ArticleRail", () => {
  test("happy path - none", () => {
    const result = ArticleRail.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleAssessmentsWithoutClickbait,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleRailWithoutMarkers);
  });

  test("happy path - clickbait", () => {
    const result = ArticleRail.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleAssessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleRail);
  });

  test("happy path - rare_source", () => {
    const result = ArticleRail.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleAssessmentsWithoutClickbait,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleRailRareSource);
  });

  test("happy path - rare_source - not rare", () => {
    const result = ArticleRail.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleAssessmentsWithoutClickbait,
      rareSources: new Set(),
    });

    expect(result).toEqual(mocks.articleRailWithoutMarkers);
  });

  test("happy path - both", () => {
    const result = ArticleRail.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleAssessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleRailClickbaitRareSource);
  });
});
