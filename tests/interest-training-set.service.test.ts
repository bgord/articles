import { describe, expect, test } from "bun:test";
import * as Assessments from "+assessments";
import * as mocks from "./mocks";

describe("InterestTrainingSet", () => {
  test("happy path", () => {
    const set = new Assessments.Services.InterestTrainingSet([
      mocks.interestTrainingArticleRead,
      mocks.interestTrainingArticleDismissed,
    ]);

    expect(set.samples).toEqual([mocks.interestTrainingSamplePositive, mocks.interestTrainingSampleNegative]);
    expect(set.counts()).toEqual(mocks.interestTrainingCounts);
  });

  test("drops articles without title", () => {
    const set = new Assessments.Services.InterestTrainingSet([mocks.interestTrainingArticleWithoutTitle]);

    expect(set.samples).toEqual([]);
    expect(set.counts()).toEqual(mocks.interestTrainingCountsEmpty);
  });

  test("drops unlabelled articles", () => {
    const set = new Assessments.Services.InterestTrainingSet([mocks.interestTrainingArticleUnread]);

    expect(set.samples).toEqual([]);
    expect(set.counts()).toEqual(mocks.interestTrainingCountsEmpty);
  });
});
