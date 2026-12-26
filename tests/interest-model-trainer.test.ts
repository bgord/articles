import { describe, expect, test } from "bun:test";
import { InterestFeatures } from "+infra/adapters/assessments/interest-features";
import { InterestModelTrainer } from "+infra/adapters/assessments/interest-model-trainer";
import { InterestPickRates } from "+infra/adapters/assessments/interest-pick-rates";
import * as mocks from "./mocks";

const trainer = new InterestModelTrainer();

describe("InterestModelTrainer", () => {
  test("happy path", async () => {
    const result = await trainer.train(mocks.interestModelSamples);

    expect(result?.auc).toEqual(mocks.interestModelAuc);
    expect(result?.model.positives).toEqual(16);
    expect(result?.model.negatives).toEqual(16);
  });

  test("tied", async () => {
    const result = await trainer.train(mocks.interestModelSamplesTied);

    expect(result?.auc).toEqual(mocks.interestModelAucTied);
  });

  test("no candidate - newest week without positives", async () => {
    const result = await trainer.train(mocks.interestModelSamplesHoldoutWithoutPositives);

    expect(result).toEqual(null);
  });

  test("validation ignores decisions made in the newest week", async () => {
    const result = await trainer.train(mocks.interestModelSamplesDecidedLate);

    expect(result?.auc).toEqual(mocks.interestModelAuc);
  });

  test("candidate knows the pick rates as of the latest decision", async () => {
    const result = await trainer.train(mocks.interestModelSamples);

    expect(result?.model.pickRates.at).toEqual(mocks.interestModelSamples.at(-1)!.decidedAt);
  });

  test("recent samples outweigh old ones", async () => {
    const { model } = (await trainer.train(mocks.interestModelSamplesTasteChanged))!;
    // Without any pick rates, only the words can tell the two apart.
    const noPickRates = InterestPickRates.startingAt(mocks.T0.ms);
    const positive = InterestFeatures.from(mocks.interestArticlePositive, noPickRates);
    const negative = InterestFeatures.from(mocks.interestArticleNegative, noPickRates);

    expect(positive.score(model)).toBeGreaterThan(negative.score(model));
  });
});
