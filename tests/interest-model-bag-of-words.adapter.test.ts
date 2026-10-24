import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import { InterestModelBagOfWordsAdapter } from "+infra/adapters/assessments/interest-model-bag-of-words.adapter";
import * as mocks from "./mocks";

const deps = { Clock: new bg.ClockFixedAdapter(mocks.T0) };

const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

describe("InterestModelBagOfWordsAdapter.verify", () => {
  test("happy path", async () => {
    const result = await adapter.verify();

    expect(result).toEqual(bg.PrerequisiteVerification.success);
  });
});

describe("InterestModelBagOfWordsAdapter.train", () => {
  test("happy path", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.train(mocks.userId, mocks.interestModelSamples);

    expect(result).toEqual(mocks.interestModelTrainingActivated);
  });

  test("rejected", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.train(mocks.userId, mocks.interestModelSamplesTied);

    expect(result).toEqual(mocks.interestModelTrainingRejected);
  });

  test("holdout without positives", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    await expect(() =>
      adapter.train(mocks.userId, mocks.interestModelSamplesHoldoutWithoutPositives),
    ).toThrow("Interest model holdout misses a label");
  });
});

describe("InterestModelBagOfWordsAdapter.predict", () => {
  test("no active model", async () => {
    const result = await adapter.predict(mocks.userId, mocks.articleInterestText);

    expect(result).toEqual(null);
  });

  test("happy path", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "example.com — positive 100");

    expect(result?.version).toEqual(mocks.interestModelVersion);
    expect(result?.probability).toBeGreaterThan(0.5);
  });

  test("happy path - negative", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "example.com — negative 100");

    expect(result?.probability).toBeLessThan(0.5);
  });

  test("happy path - latest version", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamples);
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "example.com — positive 100");

    expect(result?.version).toEqual(mocks.interestModelVersionSecond);
  });

  test("rejected model", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.train(mocks.userId, mocks.interestModelSamplesTied);

    const result = await adapter.predict(mocks.userId, "example.com — positive 100");

    expect(result).toEqual(null);
  });
});
