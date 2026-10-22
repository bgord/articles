// cSpell:ignore ollama
import { Database } from "bun:sqlite";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Assessments from "+assessments";
import type * as Auth from "+auth";

export type InterestModelOllamaAdapterConfig = {
  url: string;
  embedder: string;
  dimensions: number;
  database: string;
};

type Dependencies = { TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

type InterestModelRow = { version: number; embedder: string; weights: Uint8Array; bias: number };

export class InterestModelOllamaAdapter implements Assessments.Ports.InterestModelPort {
  private readonly db: Database;

  private readonly HashContent = new bg.HashContentSha256Strategy();

  constructor(
    private readonly config: InterestModelOllamaAdapterConfig,
    private readonly deps: Dependencies,
  ) {
    this.db = new Database(config.database);

    this.db.run("PRAGMA journal_mode = WAL");
    this.db.run("PRAGMA busy_timeout = 5000");
    this.db.run(`
      CREATE TABLE IF NOT EXISTS interest_embeddings (
        embedder TEXT NOT NULL,
        textHash TEXT NOT NULL,
        vector BLOB NOT NULL,
        PRIMARY KEY (embedder, textHash)
      )
    `);
    this.db.run(`
      CREATE TABLE IF NOT EXISTS interest_models (
        userId TEXT NOT NULL,
        version INTEGER NOT NULL,
        embedder TEXT NOT NULL,
        weights BLOB NOT NULL,
        bias REAL NOT NULL,
        auc REAL NOT NULL,
        positives INTEGER NOT NULL,
        negatives INTEGER NOT NULL,
        trainedAt INTEGER NOT NULL,
        PRIMARY KEY (userId, version)
      )
    `);
  }

  async train(
    _userId: Auth.VO.UserIdType,
    _samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelTraining | null> {
    throw new Error("Not implemented");
  }

  async predict(
    userId: Auth.VO.UserIdType,
    text: string,
  ): Promise<Assessments.Ports.InterestPrediction | null> {
    const model = this.db
      .query<InterestModelRow, [string]>(
        `SELECT version, embedder, weights, bias FROM interest_models
         WHERE userId = ? ORDER BY version DESC LIMIT 1`,
      )
      .get(userId);

    if (!model) return null;
    if (model.embedder !== this.config.embedder) return null;

    const vector = await this.vector(text);
    const weights = new Float32Array(model.weights.slice().buffer);

    let score = model.bias;
    for (let i = 0; i < weights.length; i++) score += (weights[i] as number) * (vector[i] as number);

    return {
      version: v.parse(Assessments.VO.InterestModelVersion, model.version),
      probability: v.parse(Assessments.VO.Probability, 1 / (1 + Math.exp(-score))),
    };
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

  private async vector(text: string): Promise<Float32Array> {
    const textHash = (await this.HashContent.hash(text)).get();

    const cached = this.db
      .query<{ vector: Uint8Array }, [string, string]>(
        "SELECT vector FROM interest_embeddings WHERE embedder = ? AND textHash = ?",
      )
      .get(this.config.embedder, textHash);

    if (cached) return new Float32Array(cached.vector.slice().buffer);

    const vector = await this.embed(text);

    this.db
      .query("INSERT OR REPLACE INTO interest_embeddings (embedder, textHash, vector) VALUES (?, ?, ?)")
      .run(this.config.embedder, textHash, new Uint8Array(vector.buffer));

    return vector;
  }

  private async embed(text: string): Promise<Float32Array> {
    const response = await this.deps.TimeoutCancellableRunner.cancellable(
      (signal) =>
        fetch(`${this.config.url}/api/embed`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ model: this.config.embedder, input: [text] }),
          signal,
        }),
      tools.Duration.Seconds(60),
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const {
      embeddings: [embedding],
    } = v.parse(
      v.object({
        embeddings: v.strictTuple([v.pipe(v.array(v.number()), v.length(this.config.dimensions))]),
      }),
      await response.json(),
    );
    const norm = Math.hypot(...embedding);

    return Float32Array.from(embedding, (value) => value / norm);
  }
}
