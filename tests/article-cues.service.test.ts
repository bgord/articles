import { describe, expect, test } from "bun:test";
import { ArticleCues } from "+app/services/article-cues";
import * as mocks from "./mocks";

describe("ArticleCues", () => {
  test("happy path - none", () => {
    const result = ArticleCues.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleAssessmentsWithoutClickbait,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleCuesWithoutMarkers);
  });

  test("happy path - clickbait", () => {
    const result = ArticleCues.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleAssessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleCues);
  });

  test("happy path - rare_source", () => {
    const result = ArticleCues.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleAssessmentsWithoutClickbait,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleCuesRareSource);
  });

  test("happy path - rare_source - not rare", () => {
    const result = ArticleCues.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleAssessmentsWithoutClickbait,
      rareSources: new Set(),
    });

    expect(result).toEqual(mocks.articleCuesWithoutMarkers);
  });

  test("happy path - both", () => {
    const result = ArticleCues.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleAssessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleCuesClickbaitRareSource);
  });
});
