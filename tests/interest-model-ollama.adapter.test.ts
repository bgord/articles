import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { InterestModelOllamaAdapter } from "+infra/adapters/assessments/interest-model-ollama.adapter";
import * as mocks from "./mocks";

const adapter = new InterestModelOllamaAdapter(
  { url: "http://127.0.0.1:11434", embedder: "embedder:1", dimensions: 3, database: ":memory:" },
  { TimeoutCancellableRunner: new bg.TimeoutCancellableRunnerBare() },
);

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

describe("InterestModelOllamaAdapter.predict", () => {
  test("no active model", async () => {
    using fetch = spyOn(global, "fetch");

    const result = await adapter.predict(mocks.userId, mocks.articleInterestText);

    expect(result).toEqual(null);
    expect(fetch).not.toHaveBeenCalled();
  });
});
