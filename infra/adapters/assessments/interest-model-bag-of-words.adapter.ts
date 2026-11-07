// cSpell:ignore adagrad
import { Database } from "bun:sqlite";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import type * as Auth from "+auth";

export type InterestModelBagOfWordsAdapterConfig = { database: string };

type Dependencies = { Clock: bg.ClockPort };

export type InterestModelBagOfWords = {
  weights: Float32Array;
  bias: number;
  positives: number;
  negatives: number;
};

type InterestModelRow = { version: number; weights: Uint8Array; bias: number };

type InterestFeatures = { indexes: Int32Array; value: number };

const BUCKETS = 2 ** 18;
const HOLDOUT_EVERY = 5;
const EPOCHS = 200;
const LEARNING_RATE = 1;
const L2 = 0.00001;
const EPSILON = 1e-8;
const YIELD_EVERY = 2000;

export class InterestModelBagOfWordsAdapter implements Assessments.Ports
  .InterestModelPort<InterestModelBagOfWords> {
  private readonly db: Database;

  private readonly HashContent = new bg.HashContentSha256Strategy();

  constructor(
    config: InterestModelBagOfWordsAdapterConfig,
    private readonly deps: Dependencies,
  ) {
    this.db = new Database(config.database);

    this.db.run("PRAGMA journal_mode = WAL");
    this.db.run("PRAGMA busy_timeout = 5000");
    this.db.run(`
      CREATE TABLE IF NOT EXISTS interest_models (
        userId TEXT NOT NULL,
        version INTEGER NOT NULL,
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

  async fit(
    samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelCandidate<InterestModelBagOfWords>> {
    const rows: Array<{ features: InterestFeatures; positive: boolean; holdout: boolean }> = [];

    for (const [index, sample] of samples.entries()) {
      const hash = (await this.HashContent.hash(sample.article.text.toString())).get();

      rows.push({
        features: this.features(sample.article),
        positive: sample.label === Assessments.VO.InterestLabelEnum.positive,
        holdout: Number.parseInt(hash.slice(0, 8), 16) % HOLDOUT_EVERY === 0,
      });

      if (index % YIELD_EVERY === 0) await Bun.sleep(0);
    }

    const model = await this.descend(rows.filter((row) => !row.holdout));
    const auc = v.parse(
      Assessments.VO.Probability,
      this.auc(
        rows
          .filter((row) => row.holdout)
          .map((row) => ({ positive: row.positive, score: this.score(model, row.features) })),
      ),
    );

    const positives = rows.filter((row) => row.positive).length;

    return { auc, model: { ...model, positives, negatives: rows.length - positives } };
  }

  async activate(
    userId: Auth.VO.UserIdType,
    candidate: Assessments.Ports.InterestModelCandidate<InterestModelBagOfWords>,
  ): Promise<void> {
    this.db.transaction(() => {
      const latest = this.db
        .query<{ version: number | null }, [string]>(
          "SELECT max(version) AS version FROM interest_models WHERE userId = ?",
        )
        .get(userId);

      this.db
        .query("INSERT INTO interest_models VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .run(
          userId,
          (latest?.version ?? 0) + 1,
          new Uint8Array(candidate.model.weights.buffer),
          candidate.model.bias,
          candidate.auc,
          candidate.model.positives,
          candidate.model.negatives,
          this.deps.Clock.now().ms,
        );
    })();
  }

  async predict(
    userId: Auth.VO.UserIdType,
    article: Assessments.Ports.InterestArticle,
  ): Promise<Assessments.Ports.InterestPrediction | null> {
    const model = this.db
      .query<InterestModelRow, [string]>(
        "SELECT version, weights, bias FROM interest_models WHERE userId = ? ORDER BY version DESC LIMIT 1",
      )
      .get(userId);

    if (!model) return null;

    const weights = new Float32Array(model.weights.slice().buffer);
    const score = this.score({ weights, bias: model.bias }, this.features(article));

    return {
      version: v.parse(Assessments.VO.InterestModelVersion, model.version),
      probability: v.parse(Assessments.VO.Probability, 1 / (1 + Math.exp(-score))),
    };
  }

  // Tokens: the host, the source (feed, or web), lowercase headline words and adjacent word pairs, HTML tags stripped.
  // Each token is hashed into a bucket; the row is the set of buckets with an L2-normalized binary value.
  private features(article: Assessments.Ports.InterestArticle): InterestFeatures {
    const words =
      article.text.headline
        .replace(/<[^>]*>/g, " ")
        .toLowerCase()
        .match(/[\p{L}\p{N}]+/gu) ?? [];
    const source =
      article.source.type === Articles.VO.ArticleSourceTypeEnum.rss
        ? article.source.sourceId
        : article.source.type;
    const tokens = [`host:${article.text.host}`, `source:${source}`];

    for (const [index, word] of words.entries()) {
      tokens.push(`word:${word}`);
      if (index + 1 < words.length) tokens.push(`pair:${word} ${words[index + 1]}`);
    }

    const indexes = Int32Array.from(new Set(tokens.map((token) => Bun.hash.crc32(token) % BUCKETS)));

    return { indexes, value: 1 / Math.sqrt(indexes.length) };
  }

  private score(
    model: { weights: Float32Array | Float64Array; bias: number },
    features: InterestFeatures,
  ): number {
    let score = model.bias;

    for (const index of features.indexes) score += (model.weights[index] as number) * features.value;

    return score;
  }

  // Logistic regression, full-batch gradient descent with Adagrad step sizes: each bucket's step shrinks with its
  // own gradient history, so rare tokens still move while frequent ones settle. Buckets no training row touches
  // keep a zero gradient and a zero weight, so only the touched ones are updated.
  private async descend(
    rows: ReadonlyArray<{ features: InterestFeatures; positive: boolean }>,
  ): Promise<{ weights: Float32Array; bias: number }> {
    const weights = new Float64Array(BUCKETS);
    const gradient = new Float64Array(BUCKETS);
    const history = new Float64Array(BUCKETS);
    const marked = new Uint8Array(BUCKETS);
    let bias = 0;
    let biasHistory = 0;

    for (const row of rows) for (const index of row.features.indexes) marked[index] = 1;

    const touched: Array<number> = [];

    for (let index = 0; index < BUCKETS; index++) if (marked[index] === 1) touched.push(index);

    for (let epoch = 0; epoch < EPOCHS; epoch++) {
      for (const index of touched) gradient[index] = 0;
      let errors = 0;

      for (const row of rows) {
        const error =
          1 / (1 + Math.exp(-this.score({ weights, bias }, row.features))) - (row.positive ? 1 : 0);

        errors += error;
        for (const index of row.features.indexes) {
          gradient[index] = (gradient[index] as number) + error * row.features.value;
        }
      }

      for (const index of touched) {
        const weight = weights[index] as number;
        const step = (gradient[index] as number) / rows.length + L2 * weight;

        history[index] = (history[index] as number) + step ** 2;
        weights[index] = weight - (LEARNING_RATE * step) / (Math.sqrt(history[index] as number) + EPSILON);
      }

      const biasStep = errors / rows.length;

      biasHistory += biasStep ** 2;
      bias -= (LEARNING_RATE * biasStep) / (Math.sqrt(biasHistory) + EPSILON);

      await Bun.sleep(0);
    }

    return { weights: Float32Array.from(weights), bias };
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
