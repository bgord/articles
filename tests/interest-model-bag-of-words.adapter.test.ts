import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import { InterestModelBagOfWordsAdapter } from "+infra/adapters/assessments/interest-model-bag-of-words.adapter";
import * as mocks from "./mocks";

const deps = { Clock: new bg.ClockFixedAdapter(mocks.T0) };

describe("InterestModelBagOfWordsAdapter", () => {
  test("train - activated", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.train(mocks.userId, mocks.interestModelSamples);

    expect(result).toEqual(mocks.interestModelTrainingActivated);
  });

  test("train - rejected", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.train(mocks.userId, mocks.interestModelSamplesTied);

    expect(result).toEqual(mocks.interestModelTrainingRejected);
  });

  test("train - holdout without positives", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    expect(async () =>
      adapter.train(mocks.userId, mocks.interestModelSamplesHoldoutWithoutPositives),
    ).toThrow("Interest model holdout misses a label");
  });

  test("predict - no active model", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.predict(mocks.userId, mocks.articleAssessmentText);

    expect(result).toEqual(null);
  });

  test("predict - positive", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "example.com — positive 100");

    expect(result?.version).toEqual(mocks.interestModelVersion);
    expect(result?.probability).toBeGreaterThan(0.5);
  });

  test("predict - negative", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "example.com — negative 100");

    expect(result?.probability).toBeLessThan(0.5);
  });

  test("predict - latest version", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamples);
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "example.com — positive 100");

    expect(result?.version).toEqual(mocks.interestModelVersionSecond);
  });

  test("predict - rejected model", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamplesTied);

    const result = await adapter.predict(mocks.userId, "example.com — positive 100");

    expect(result).toEqual(null);
  });
});
