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
  budget: tools.Size;
};

type Dependencies = { Clock: bg.ClockPort; TimeoutCancellableRunner: bg.TimeoutCancellableRunnerPort };

type InterestModelRow = { version: number; embedder: string; weights: Uint8Array; bias: number };

const BATCH = 32;
const HOLDOUT_EVERY = 5;
const EPOCHS = 500;
const LEARNING_RATE = 1;
const L2 = 0.0001;
const GATE = 0.65;
const YIELD_EVERY = 2000;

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
    userId: Auth.VO.UserIdType,
    samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelTraining | null> {
    const dimensions = this.config.dimensions;
    const size = tools.Size.fromBytes(samples.length * dimensions * Float32Array.BYTES_PER_ELEMENT);

    if (!size.isSmallerThan(this.config.budget)) throw new Error("Interest model training over budget");

    this.db.query("DELETE FROM interest_embeddings WHERE embedder != ?").run(this.config.embedder);

    const rows: Array<{ positive: boolean; holdout: boolean }> = [];
    const matrix = new Float32Array(samples.length * dimensions);
    const bytes = new Uint8Array(matrix.buffer);
    const missing = new Map<string, { text: string; indexes: Array<number> }>();

    for (const [index, sample] of samples.entries()) {
      const hash = await this.hash(sample.text);
      const cached = this.cachedBytes(hash);

      rows.push({
        positive: sample.label === Assessments.VO.InterestLabelEnum.positive,
        holdout: Number.parseInt(hash.slice(0, 8), 16) % HOLDOUT_EVERY === 0,
      });

      if (cached) bytes.set(cached, index * dimensions * Float32Array.BYTES_PER_ELEMENT);
      else {
        const entry = missing.get(hash) ?? { text: sample.text, indexes: [] };
        entry.indexes.push(index);
        missing.set(hash, entry);
      }

      if (index % YIELD_EVERY === 0) await Bun.sleep(0);
    }

    const entries = [...missing.entries()];

    for (let start = 0; start < entries.length; start += BATCH) {
      const batch = entries.slice(start, start + BATCH);
      const vectors = await this.embed(batch.map(([, entry]) => entry.text));

      this.db.transaction(() => {
        for (const [position, [hash, entry]] of batch.entries()) {
          const vector = vectors[position] as Float32Array;

          this.cache(hash, vector);
          for (const index of entry.indexes) matrix.set(vector, index * dimensions);
        }
      })();
    }

    const training = rows.flatMap((row, index) => (row.holdout ? [] : [{ index, positive: row.positive }]));
    const holdout = rows.flatMap((row, index) => (row.holdout ? [{ index, positive: row.positive }] : []));

    const model = await this.fit(matrix, training);
    const auc = v.parse(
      Assessments.VO.Probability,
      this.auc(
        holdout.map((row) => ({
          positive: row.positive,
          score: this.score(model, matrix.subarray(row.index * dimensions, (row.index + 1) * dimensions)),
        })),
      ),
    );

    if (auc < GATE) return { auc, activated: false };

    const positives = rows.filter((row) => row.positive).length;

    this.db.transaction(() => {
      const latest = this.db
        .query<{ version: number | null }, [string]>(
          "SELECT max(version) AS version FROM interest_models WHERE userId = ?",
        )
        .get(userId);

      this.db
        .query("INSERT INTO interest_models VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .run(
          userId,
          (latest?.version ?? 0) + 1,
          this.config.embedder,
          new Uint8Array(model.weights.buffer),
          model.bias,
          auc,
          positives,
          rows.length - positives,
          this.deps.Clock.now().ms,
        );
    })();

    return { auc, activated: true };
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

    const hash = await this.hash(text);
    let vector = this.cached(hash);

    if (!vector) {
      vector = (await this.embed([text]))[0] as Float32Array;
      this.cache(hash, vector);
    }

    const score = this.score({ weights: this.fromBlob(model.weights), bias: model.bias }, vector);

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

  private async hash(text: string): Promise<string> {
    return (await this.HashContent.hash(text)).get();
  }

  private cached(hash: string): Float32Array | null {
    const blob = this.cachedBytes(hash);

    return blob ? this.fromBlob(blob) : null;
  }

  private cachedBytes(hash: string): Uint8Array | null {
    const row = this.db
      .query<{ vector: Uint8Array }, [string, string]>(
        "SELECT vector FROM interest_embeddings WHERE embedder = ? AND textHash = ?",
      )
      .get(this.config.embedder, hash);

    return row?.vector ?? null;
  }

  private cache(hash: string, vector: Float32Array): void {
    this.db
      .query("INSERT OR REPLACE INTO interest_embeddings (embedder, textHash, vector) VALUES (?, ?, ?)")
      .run(this.config.embedder, hash, new Uint8Array(vector.buffer));
  }

  private fromBlob(blob: Uint8Array): Float32Array {
    return new Float32Array(blob.slice().buffer);
  }

  private async embed(texts: ReadonlyArray<string>): Promise<Array<Float32Array>> {
    const response = await this.deps.TimeoutCancellableRunner.cancellable(
      (signal) =>
        fetch(`${this.config.url}/api/embed`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ model: this.config.embedder, input: texts }),
          signal,
        }),
      tools.Duration.Seconds(60),
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const { embeddings } = v.parse(
      v.object({
        embeddings: v.pipe(
          v.array(v.pipe(v.array(v.number()), v.length(this.config.dimensions))),
          v.length(texts.length),
        ),
      }),
      await response.json(),
    );

    return embeddings.map((embedding) => {
      const norm = Math.hypot(...embedding);

      return Float32Array.from(embedding, (value) => value / norm);
    });
  }

  private score(model: { weights: Float32Array; bias: number }, vector: Float32Array): number {
    let score = model.bias;

    for (let j = 0; j < model.weights.length; j++) {
      score += (model.weights[j] as number) * (vector[j] as number);
    }

    return score;
  }

  // Logistic regression on standardised features, full-batch gradient descent. The standardisation is folded
  // into the returned weights and bias, so scoring takes the raw (L2-normalised) vector.
  private async fit(
    matrix: Float32Array,
    rows: ReadonlyArray<{ index: number; positive: boolean }>,
  ): Promise<{ weights: Float32Array; bias: number }> {
    const dimensions = this.config.dimensions;
    const mean = new Float64Array(dimensions);
    const deviation = new Float64Array(dimensions);

    for (const [position, row] of rows.entries()) {
      for (let j = 0; j < dimensions; j++) {
        mean[j] = (mean[j] as number) + (matrix[row.index * dimensions + j] as number) / rows.length;
      }

      if (position % YIELD_EVERY === 0) await Bun.sleep(0);
    }
    for (const [position, row] of rows.entries()) {
      for (let j = 0; j < dimensions; j++) {
        const difference = (matrix[row.index * dimensions + j] as number) - (mean[j] as number);

        deviation[j] = (deviation[j] as number) + difference ** 2 / rows.length;
      }

      if (position % YIELD_EVERY === 0) await Bun.sleep(0);
    }
    for (let j = 0; j < dimensions; j++) deviation[j] = Math.sqrt(deviation[j] as number) || 1;

    const weights = new Float64Array(dimensions);
    const effective = new Float64Array(dimensions);
    const gradient = new Float64Array(dimensions);
    let bias = 0;
    let offset = 0;

    for (let epoch = 0; epoch < EPOCHS; epoch++) {
      offset = bias;
      for (let j = 0; j < dimensions; j++) {
        effective[j] = (weights[j] as number) / (deviation[j] as number);
        offset -= (effective[j] as number) * (mean[j] as number);
      }

      gradient.fill(0);
      let errors = 0;

      for (const [position, row] of rows.entries()) {
        const start = row.index * dimensions;
        let score = offset;

        for (let j = 0; j < dimensions; j++) {
          score += (effective[j] as number) * (matrix[start + j] as number);
        }

        const error = 1 / (1 + Math.exp(-score)) - (row.positive ? 1 : 0);

        errors += error;
        for (let j = 0; j < dimensions; j++) {
          gradient[j] = (gradient[j] as number) + error * (matrix[start + j] as number);
        }

        if (position % YIELD_EVERY === 0) await Bun.sleep(0);
      }

      for (let j = 0; j < dimensions; j++) {
        const step = ((gradient[j] as number) - (mean[j] as number) * errors) / (deviation[j] as number);

        const weight = weights[j] as number;

        weights[j] = weight - LEARNING_RATE * (step / rows.length + L2 * weight);
      }
      bias -= (LEARNING_RATE * errors) / rows.length;
    }

    offset = bias;
    for (let j = 0; j < dimensions; j++) {
      effective[j] = (weights[j] as number) / (deviation[j] as number);
      offset -= (effective[j] as number) * (mean[j] as number);
    }

    return { weights: Float32Array.from(effective), bias: offset };
  }

  // Mann-Whitney U: rank the scores, tied scores share their average rank (a tie counts as 0.5).
  private auc(scored: ReadonlyArray<{ positive: boolean; score: number }>): number {
    const groups = new Map<number, { count: number; positives: number }>();

    for (const item of scored.toSorted((a, b) => a.score - b.score)) {
      const group = groups.get(item.score) ?? { count: 0, positives: 0 };

      group.count += 1;
      group.positives += item.positive ? 1 : 0;
      groups.set(item.score, group);
    }

    const positives = scored.filter((item) => item.positive).length;
    const negatives = scored.length - positives;

    if (positives === 0 || negatives === 0) throw new Error("Interest model holdout misses a label");

    let rank = 0;
    let positiveRanks = 0;

    for (const group of groups.values()) {
      positiveRanks += (rank + (group.count + 1) / 2) * group.positives;
      rank += group.count;
    }

    return (positiveRanks - (positives * (positives + 1)) / 2) / (positives * negatives);
  }
}
