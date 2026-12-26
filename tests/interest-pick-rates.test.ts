import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Assessments from "+assessments";
import { InterestPickRates } from "+infra/adapters/assessments/interest-pick-rates";
import * as mocks from "./mocks";

const [positive] = mocks.interestModelSamples;
const dismissed = {
  ...positive!,
  article: mocks.interestArticleUnseenWeb,
  label: Assessments.VO.InterestLabelEnum.negative,
  decidedAt: mocks.T0.ms,
};
const sample = { ...positive!, addedAt: mocks.T0.ms, decidedAt: mocks.T0.ms };
const HOST_RATE = 1;
const HOST_EVIDENCE = 2;
const SOURCE_RATE = 3;

describe("InterestPickRates", () => {
  test("unknown host and source stay at the overall rate", () => {
    const features = InterestPickRates.startingAt(mocks.T0.ms).features(mocks.interestArticle);

    expect(features.length).toEqual(InterestPickRates.SIZE);
    expect(features[HOST_RATE]).toEqual(0);
    expect(features[HOST_EVIDENCE]).toEqual(0);
    expect(features[SOURCE_RATE]).toEqual(0);
  });

  test("picked source is above, dismissed source below the overall rate", () => {
    const rates = InterestPickRates.startingAt(mocks.T0.ms);
    rates.record(sample);
    rates.record(dismissed);

    expect(rates.features(mocks.interestArticleUnseenRss)[SOURCE_RATE]).toBeGreaterThan(0);
    expect(rates.features(mocks.interestArticleUnseenWeb)[SOURCE_RATE]).toBeLessThan(0);
  });

  test("one picked article", () => {
    const rates = InterestPickRates.startingAt(mocks.T0.ms);
    rates.record(sample);

    const features = rates.features(sample.article);

    // Overall 2 of 4 with the prior, host and source 3 of 5.
    expect(features[0]).toBeCloseTo(0);
    expect(features[HOST_RATE]).toBeCloseTo(Math.log(0.6 / 0.4) * 0.4);
    expect(features[HOST_EVIDENCE]).toBeCloseTo(Math.log(2) * 0.15);
    expect(features[SOURCE_RATE]).toBeCloseTo(Math.log(0.6 / 0.4) * 0.4);
  });

  test("old decisions fade", () => {
    const rates = InterestPickRates.startingAt(mocks.T0.ms);
    rates.record(sample);

    const fresh = rates.features(sample.article)[HOST_EVIDENCE]!;
    rates.advanceTo(mocks.T0.add(tools.Duration.Days(30)).ms);
    const later = rates.features(sample.article)[HOST_EVIDENCE]!;

    expect(later / fresh).toBeCloseTo(Math.log1p(0.5) / Math.log1p(1));
  });

  test("snapshot restores the rates", () => {
    const rates = InterestPickRates.startingAt(mocks.T0.ms);
    rates.record(sample);

    const restored = new InterestPickRates(JSON.parse(JSON.stringify(rates.snapshot())));

    expect(restored.features(sample.article)).toEqual(rates.features(sample.article));
  });
});
