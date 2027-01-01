import { describe, expect, test } from "bun:test";
import { ArticleCues } from "+app/services/article-cues";
import * as mocks from "./mocks";

describe("ArticleCues", () => {
  test("happy path - none", () => {
    const result = ArticleCues.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleAssessmentsMissing,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleCuesMissing);
  });

  test("happy path - likely_interesting", () => {
    const result = ArticleCues.for({
      source: mocks.articleUnreadListItem.source,
      assessments: mocks.articleAssessmentsWithoutClickbait,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleCuesLikelyInteresting);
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

    expect(result).toEqual(mocks.articleCuesLikelyInteresting);
  });

  test("happy path - all", () => {
    const result = ArticleCues.for({
      source: mocks.articleListSourceRss,
      assessments: mocks.articleAssessments,
      rareSources: mocks.rareSources,
    });

    expect(result).toEqual(mocks.articleCuesClickbaitRareSource);
  });
});
