// cSpell:ignore ollama
import * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import type * as Auth from "+auth";

export type InterestModelOllamaAdapterConfig = { url: string; embedder: string };

export class InterestModelOllamaAdapter implements Assessments.Ports.InterestModelPort {
  constructor(private readonly config: InterestModelOllamaAdapterConfig) {}

  async train(
    _userId: Auth.VO.UserIdType,
    _samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelTraining | null> {
    throw new Error("Not implemented");
  }

  async predict(
    _userId: Auth.VO.UserIdType,
    _text: string,
  ): Promise<Assessments.Ports.InterestPrediction | null> {
    throw new Error("Not implemented");
  }

  async verify(): Promise<bg.PrerequisiteVerificationResult> {
    try {
      const response = await fetch(`${this.config.url}/api/show`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model: this.config.embedder }),
      });

      if (response.ok) return bg.PrerequisiteVerification.success;
      return bg.PrerequisiteVerification.failure(`HTTP ${response.status}`);
    } catch (error) {
      return bg.PrerequisiteVerification.failure(error);
    }
  }
}
