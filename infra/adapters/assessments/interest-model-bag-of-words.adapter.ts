import { Database } from "bun:sqlite";
import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Assessments from "+assessments";
import type * as Auth from "+auth";
import { InterestFeatures } from "./interest-features";
import { type InterestModelBagOfWords, InterestModelTrainer } from "./interest-model-trainer";
import { InterestPickRates } from "./interest-pick-rates";

export type InterestModelBagOfWordsAdapterConfig = { database: string };

type Dependencies = { Clock: bg.ClockPort };

type InterestModelRow = { version: number; weights: Uint8Array; bias: number; pickRates: string };

export class InterestModelBagOfWordsAdapter implements Assessments.Ports
  .InterestModelPort<InterestModelBagOfWords> {
  private readonly db: Database;

  private readonly trainer = new InterestModelTrainer();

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
    this.addPickRates();
  }

  async fit(
    samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelCandidate<InterestModelBagOfWords> | null> {
    return this.trainer.train(samples);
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
        .query(
          `INSERT INTO interest_models
           (userId, version, weights, bias, pickRates, auc, positives, negatives, trainedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          userId,
          (latest?.version ?? 0) + 1,
          new Uint8Array(candidate.model.weights.buffer),
          candidate.model.bias,
          JSON.stringify(candidate.model.pickRates),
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
        `SELECT version, weights, bias, pickRates FROM interest_models
         WHERE userId = ? AND pickRates IS NOT NULL ORDER BY version DESC LIMIT 1`,
      )
      .get(userId);

    if (!model) return null;

    const weights = new Float32Array(model.weights.slice().buffer);
    const pickRates = new InterestPickRates(JSON.parse(model.pickRates));
    const features = InterestFeatures.from(article, pickRates);

    return {
      version: v.parse(Assessments.VO.InterestModelVersion, model.version),
      probability: v.parse(Assessments.VO.Probability, features.probability({ weights, bias: model.bias })),
    };
  }

  async forget(userId: Auth.VO.UserIdType): Promise<void> {
    this.db.query("DELETE FROM interest_models WHERE userId = ?").run(userId);
  }

  // Models trained before pick rates stay in the table without them, and are never used to predict.
  private addPickRates(): void {
    const columns = this.db.query<{ name: string }, []>("PRAGMA table_info(interest_models)").all();
    if (columns.some((column) => column.name === "pickRates")) return;

    this.db.run("ALTER TABLE interest_models ADD COLUMN pickRates TEXT");
  }
}
