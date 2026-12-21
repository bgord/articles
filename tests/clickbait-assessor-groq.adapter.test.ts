import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { ClickbaitAssessorGroqAdapter } from "+infra/adapters/assessments/clickbait-assessor-groq.adapter";
import * as mocks from "./mocks";

const adapter = new ClickbaitAssessorGroqAdapter(
  { apiKey: mocks.clickbaitAssessorApiKey },
  { TimeoutCancellableRunner: new bg.TimeoutCancellableRunnerNoop() },
);

describe("ClickbaitAssessorGroqAdapter", () => {
  test("happy path", async () => {
    using fetch = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.clickbaitCompletion));

    const result = await adapter.assess(mocks.articleAssessmentText.toString());

    expect(result).toEqual(true);
    expect(fetch).toHaveBeenCalledWith("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: expect.any(AbortSignal),
      headers: { Authorization: "Bearer groq-api-key", "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        reasoning_effort: "low",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: ClickbaitAssessorGroqAdapter.PROMPT },
          { role: "user", content: mocks.articleAssessmentText.toString() },
        ],
      }),
    });
  });

  test("response rate limited", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 429 }));

    await expect(async () => adapter.assess(mocks.articleAssessmentText.toString())).toThrow(
      "clickbait.assessor.rate.limited",
    );
  });

  test("response not ok", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 503 }));

    await expect(async () => adapter.assess(mocks.articleAssessmentText.toString())).toThrow(
      "clickbait.assessor.unavailable",
    );
  });

  test("response not json", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(new Response("<html></html>"));

    await expect(async () => adapter.assess(mocks.articleAssessmentText.toString())).toThrow(
      "clickbait.assessor.response.invalid",
    );
  });

  test("answer not json", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.clickbaitCompletionNotJson));

    await expect(async () => adapter.assess(mocks.articleAssessmentText.toString())).toThrow(
      "clickbait.assessor.response.invalid",
    );
  });

  test("answer invalid", async () => {
    using _ = spyOn(global, "fetch").mockResolvedValue(Response.json(mocks.clickbaitCompletionInvalidAnswer));

    await expect(async () => adapter.assess(mocks.articleAssessmentText.toString())).toThrow(
      "clickbait.assessor.response.invalid",
    );
  });
});
