// cSpell:ignore groq
import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Assessments from "+assessments";

export type ClickbaitAssessorGroqAdapterConfig = { apiKey: string };

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

const Answer = v.pipe(v.string(), v.parseJson(), v.object({ clickbait: v.boolean() }));

const Completion = v.object({ choices: v.tuple([v.object({ message: v.object({ content: Answer }) })]) });

export class ClickbaitAssessorGroqAdapter implements Assessments.Ports.ClickbaitAssessorPort {
  static readonly URL = "https://api.groq.com/openai/v1/chat/completions";

  static readonly MODEL = "openai/gpt-oss-120b";

  static readonly PROMPT = `You judge article headlines (English or Polish) for clickbait / engagement bait.
Clickbait: withholds the key information to provoke a click (curiosity gap), exaggerates, uses outrage or
sensationalism, or relies on vague teasers instead of stating what the article is about.
Answer only with JSON: {"clickbait": true|false}`;

  constructor(
    private readonly config: ClickbaitAssessorGroqAdapterConfig,
    private readonly deps: Dependencies,
  ) {}

  async assess(text: string): Promise<boolean> {
    const response = await this.deps.TimeoutCancellableRunner.cancellable(
      (signal) =>
        fetch(ClickbaitAssessorGroqAdapter.URL, {
          method: "POST",
          signal,
          headers: { Authorization: `Bearer ${this.config.apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: ClickbaitAssessorGroqAdapter.MODEL,
            reasoning_effort: "low",
            temperature: 0,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: ClickbaitAssessorGroqAdapter.PROMPT },
              { role: "user", content: text },
            ],
          }),
        }),
      tools.Duration.Seconds(30),
    );

    if (response.status === 429) throw new Error(Assessments.Ports.ClickbaitAssessorError.RateLimited);
    if (!response.ok) throw new Error(Assessments.Ports.ClickbaitAssessorError.Unavailable);

    const completion = v.safeParse(Completion, await response.json().catch(() => null));
    if (!completion.success) throw new Error(Assessments.Ports.ClickbaitAssessorError.ResponseInvalid);

    return completion.output.choices[0].message.content.clickbait;
  }
}
