import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import { InterestModelBagOfWordsAdapter } from "+infra/adapters/assessments/interest-model-bag-of-words.adapter";
import * as mocks from "./mocks";

const deps = { Clock: new bg.ClockFixedAdapter(mocks.T0) };

describe("InterestModelBagOfWordsAdapter", () => {
  test("fit", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.fit(mocks.interestModelSamples);

    expect(result.auc).toEqual(mocks.interestModelAuc);
  });

  test("fit - tied", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.fit(mocks.interestModelSamplesTied);

    expect(result.auc).toEqual(mocks.interestModelAucTied);
  });

  test("fit - holdout without positives", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    await expect(async () => adapter.fit(mocks.interestModelSamplesHoldoutWithoutPositives)).toThrow(
      "Interest model holdout misses a label",
    );
  });

  test("predict - no active model", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.predict(mocks.userId, mocks.articleAssessmentText);

    expect(result).toEqual(null);
  });

  test("predict - positive", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.activate(mocks.userId, await adapter.fit(mocks.interestModelSamples));

    const result = await adapter.predict(mocks.userId, mocks.articleAssessmentTextPositive);

    expect(result?.version).toEqual(mocks.interestModelVersion);
    expect(result?.probability).toBeGreaterThan(0.5);
  });

  test("predict - negative", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.activate(mocks.userId, await adapter.fit(mocks.interestModelSamples));

    const result = await adapter.predict(mocks.userId, mocks.articleAssessmentTextNegative);

    expect(result?.probability).toBeLessThan(0.5);
  });

  test("predict - latest version", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.activate(mocks.userId, await adapter.fit(mocks.interestModelSamples));
    await adapter.activate(mocks.userId, await adapter.fit(mocks.interestModelSamples));

    const result = await adapter.predict(mocks.userId, mocks.articleAssessmentTextPositive);

    expect(result?.version).toEqual(mocks.interestModelVersionSecond);
  });

  test("predict - fitted but not activated", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.fit(mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, mocks.articleAssessmentTextPositive);

    expect(result).toEqual(null);
  });

  test("forget", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    const candidate = await adapter.fit(mocks.interestModelSamples);
    await adapter.activate(mocks.userId, candidate);
    await adapter.activate(mocks.userId, candidate);
    await adapter.activate(mocks.anotherUserId, candidate);

    await adapter.forget(mocks.userId);

    expect(await adapter.predict(mocks.userId, mocks.articleAssessmentTextPositive)).toEqual(null);
    expect(await adapter.predict(mocks.anotherUserId, mocks.articleAssessmentTextPositive)).not.toEqual(null);
  });
});
