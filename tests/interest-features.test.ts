import { describe, expect, test } from "bun:test";
import * as Assessments from "+assessments";
import { InterestFeatures } from "+infra/adapters/assessments/interest-features";
import { InterestPickRates } from "+infra/adapters/assessments/interest-pick-rates";
import * as mocks from "./mocks";

const pickRates = InterestPickRates.startingAt(mocks.T0.ms);
const features = (headline: string) =>
  InterestFeatures.from(
    {
      ...mocks.interestArticle,
      text: new Assessments.Services.ArticleAssessmentText("example.com", headline),
    },
    pickRates,
  );

describe("InterestFeatures", () => {
  test("host, words and pairs", () => {
    const result = features("cat photos");

    expect(result.buckets.length).toEqual(4);
    expect(result.value).toEqual(0.5);
    expect(result.pickRates.length).toEqual(InterestPickRates.SIZE);
  });

  test("ignores case, tags and punctuation", () => {
    expect(features("<b>Cat</b>, photos!").buckets).toEqual(features("cat photos").buckets);
  });

  test("word order matters", () => {
    expect(features("photos cat").buckets).not.toEqual(features("cat photos").buckets);
  });

  test("score", () => {
    const article = features("cat photos");
    const weights = new Float64Array(InterestFeatures.SIZE);
    for (const bucket of article.buckets) weights[bucket] = 1;

    expect(article.score({ weights, bias: 1 })).toEqual(3);
    expect(features("dog").score({ weights: new Float64Array(InterestFeatures.SIZE), bias: 0 })).toEqual(0);
    expect(article.probability({ weights, bias: -2 })).toEqual(0.5);
  });
});
