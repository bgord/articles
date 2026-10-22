import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { InterestModelOllamaAdapter } from "+infra/adapters/assessments/interest-model-ollama.adapter";
import * as mocks from "./mocks";

const deps = {
  Clock: new bg.ClockFixedAdapter(mocks.T0),
  TimeoutCancellableRunner: new bg.TimeoutCancellableRunnerBare(),
};

const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);

describe("InterestModelOllamaAdapter.verify", () => {
  test("happy path", async () => {
    using fetch = spyOn(global, "fetch").mockResolvedValue(new Response("{}"));

    const result = await adapter.verify();

    expect(result).toEqual(bg.PrerequisiteVerification.success);
    expect(fetch).toHaveBeenCalledWith("http://127.0.0.1:11434/api/show", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: "embedder:1" }),
    });
  });

  test("model missing", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response("{}", { status: 404 }));

    const result = await adapter.verify();

    expect(result).toEqual(bg.PrerequisiteVerification.failure("HTTP 404"));
  });

  test("unreachable", async () => {
    using _ = spyOn(global, "fetch").mockRejectedValue(new Error("network"));

    const result = await adapter.verify();

    expect(result).toEqual({
      outcome: bg.PrerequisiteVerificationOutcome.failure,
      error: expect.objectContaining({ message: "network" }),
    });
  });
});

describe("InterestModelOllamaAdapter.train", () => {
  test("happy path", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using fetch = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.interestModelEmbeddings));

    const result = await adapter.train(mocks.userId, mocks.interestModelSamples);

    expect(result).toEqual(mocks.interestModelTrainingActivated);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]?.[1]?.body).toEqual(
      JSON.stringify({ model: "embedder:1", input: mocks.interestModelSamples.map((sample) => sample.text) }),
    );
  });

  test("happy path - cached embeddings", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using fetch = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.interestModelEmbeddings));
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.train(mocks.userId, mocks.interestModelSamples);

    expect(result).toEqual(mocks.interestModelTrainingActivated);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("rejected", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.interestModelEmbeddingsTied));

    const result = await adapter.train(mocks.userId, mocks.interestModelSamples);

    expect(result).toEqual(mocks.interestModelTrainingRejected);
  });

  test("over budget", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfigTightBudget, deps);
    using fetch = spyOn(global, "fetch");

    await expect(() => adapter.train(mocks.userId, mocks.interestModelSamples)).toThrow(
      "Interest model training over budget",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  test("holdout without positives", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using _ = spyOn(global, "fetch").mockResolvedValue(
      Response.json(mocks.interestModelEmbeddingsHoldoutWithoutPositives),
    );

    await expect(() =>
      adapter.train(mocks.userId, mocks.interestModelSamplesHoldoutWithoutPositives),
    ).toThrow("Interest model holdout misses a label");
  });

  test("embedder unavailable", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response("{}", { status: 500 }));

    await expect(() => adapter.train(mocks.userId, mocks.interestModelSamples)).toThrow("HTTP 500");
  });
});

describe("InterestModelOllamaAdapter.predict", () => {
  test("no active model", async () => {
    using fetch = spyOn(global, "fetch");

    const result = await adapter.predict(mocks.userId, mocks.articleInterestText);

    expect(result).toEqual(null);
    expect(fetch).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using fetch = spyOn(global, "fetch").mockResolvedValueOnce(Response.json(mocks.interestModelEmbeddings));
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "positive 0");

    expect(result?.version).toEqual(mocks.interestModelVersion);
    expect(result?.probability).toBeGreaterThan(0.5);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("happy path - not cached", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using fetch = spyOn(global, "fetch")
      .mockResolvedValueOnce(Response.json(mocks.interestModelEmbeddings))
      .mockResolvedValueOnce(Response.json(mocks.interestModelEmbeddingPositive));
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, mocks.articleInterestText);

    expect(result?.probability).toBeGreaterThan(0.5);
    expect(fetch.mock.calls[1]?.[1]?.body).toEqual(
      JSON.stringify({ model: "embedder:1", input: [mocks.articleInterestText] }),
    );
  });

  test("happy path - latest version", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using _ = spyOn(global, "fetch").mockResolvedValueOnce(Response.json(mocks.interestModelEmbeddings));
    await adapter.train(mocks.userId, mocks.interestModelSamples);
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "positive 0");

    expect(result?.version).toEqual(mocks.interestModelVersionSecond);
  });

  test("rejected model", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using _ = spyOn(global, "fetch").mockResolvedValueOnce(Response.json(mocks.interestModelEmbeddingsTied));
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, "positive 0");

    expect(result).toEqual(null);
  });

  test("embedder unavailable", async () => {
    const adapter = new InterestModelOllamaAdapter(mocks.interestModelOllamaConfig, deps);
    using _ = spyOn(global, "fetch")
      .mockResolvedValueOnce(Response.json(mocks.interestModelEmbeddings))
      .mockResolvedValueOnce(new Response("{}", { status: 500 }));
    await adapter.train(mocks.userId, mocks.interestModelSamples);

    await expect(() => adapter.predict(mocks.userId, mocks.articleInterestText)).toThrow("HTTP 500");
  });
});
