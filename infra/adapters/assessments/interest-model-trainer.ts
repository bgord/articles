import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Assessments from "+assessments";
import { InterestFeatures, type InterestLinearModel } from "./interest-features";
import { InterestPickRates, type InterestPickRatesSnapshot } from "./interest-pick-rates";

export type InterestModelBagOfWords = {
  weights: Float32Array;
  bias: number;
  pickRates: InterestPickRatesSnapshot;
  positives: number;
  negatives: number;
};

type InterestFeaturesRow = { features: InterestFeatures; positive: boolean; weight: number };

type InterestLearned = { model: InterestLinearModel; pickRates: InterestPickRates };

const HOLDOUT = tools.Duration.Days(7);
const SAMPLE_HALF_LIFE = tools.Duration.Days(90);
const EPOCHS = 200;
const LEARNING_RATE = 1;
const L2 = 0.0001;
const EPSILON = 1e-8;
const YIELD_EVERY = 2000;

export class InterestModelTrainer {
  // The AUC comes from a model that has not seen the newest week: it only knows what was decided before that week.
  // The candidate itself learns from every sample, the newest ones matter most.
  // There is no candidate when the newest week misses a label, as nothing can be measured then.
  async train(
    samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelCandidate<InterestModelBagOfWords> | null> {
    const auc = await this.validate(samples);
    if (auc === null) return null;

    const { model, pickRates } = await this.learn(
      samples,
      this.latest(samples.map((sample) => sample.decidedAt)),
    );
    const positives = samples.filter((sample) => this.positive(sample)).length;

    return {
      auc: v.parse(Assessments.VO.Probability, auc),
      model: {
        weights: Float32Array.from(model.weights),
        bias: model.bias,
        pickRates: pickRates.snapshot(),
        positives,
        negatives: samples.length - positives,
      },
    };
  }

  private async validate(
    samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<number | null> {
    const newest = this.latest(samples.map((sample) => sample.addedAt));
    const holdoutFrom = tools.Timestamp.fromNumber(newest - HOLDOUT.ms).ms;
    const { model, pickRates } = await this.learn(
      samples.filter((sample) => sample.addedAt <= holdoutFrom && sample.decidedAt <= holdoutFrom),
      holdoutFrom,
    );

    return this.auc(
      samples
        .filter((sample) => sample.addedAt > holdoutFrom)
        .map((sample) => ({
          positive: this.positive(sample),
          score: InterestFeatures.from(sample.article, pickRates).score(model),
        })),
    );
  }

  // Each sample sees only the pick rates known when it was added, as it will be at prediction time.
  private async learn(
    samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
    until: tools.TimestampValueType,
  ): Promise<InterestLearned> {
    const additions = samples.toSorted((a, b) => a.addedAt - b.addedAt);
    const pickRates = InterestPickRates.startingAt(additions[0]?.addedAt ?? until);
    const decisions = samples.toSorted((a, b) => a.decidedAt - b.decidedAt);
    const rows: Array<InterestFeaturesRow> = [];
    let decided = 0;

    const catchUp = (timestamp: tools.TimestampValueType) => {
      for (let next = decisions[decided]; next && next.decidedAt <= timestamp; next = decisions[++decided]) {
        pickRates.record(next);
      }

      pickRates.advanceTo(timestamp);
    };

    for (const [index, sample] of additions.entries()) {
      catchUp(sample.addedAt);
      rows.push({
        features: InterestFeatures.from(sample.article, pickRates),
        positive: this.positive(sample),
        weight: 0.5 ** ((until - sample.addedAt) / SAMPLE_HALF_LIFE.ms),
      });

      if (index % YIELD_EVERY === 0) await Bun.sleep(0);
    }

    catchUp(until);

    return { model: await this.descend(rows), pickRates };
  }

  private latest(timestamps: ReadonlyArray<tools.TimestampValueType>): tools.TimestampValueType {
    return tools.Timestamp.fromNumber(timestamps.reduce((latest, at) => Math.max(latest, at), 0)).ms;
  }

  private positive(sample: Assessments.Ports.InterestTrainingSample): boolean {
    return sample.label === Assessments.VO.InterestLabelEnum.positive;
  }

  // Logistic regression, full-batch gradient descent with Adagrad step sizes: each weight's step shrinks with its
  // own gradient history, so rare tokens still move while frequent ones settle. Buckets no training row touches
  // keep a zero gradient and a zero weight, so only the touched ones are updated.
  private async descend(rows: ReadonlyArray<InterestFeaturesRow>): Promise<InterestLinearModel> {
    const weights = new Float64Array(InterestFeatures.SIZE);
    const gradient = new Float64Array(InterestFeatures.SIZE);
    const history = new Float64Array(InterestFeatures.SIZE);
    const marked = new Uint8Array(InterestFeatures.SIZE).fill(1, InterestFeatures.BUCKETS);
    const total = rows.reduce((sum, row) => sum + row.weight, 0);
    let bias = 0;
    let biasHistory = 0;

    for (const row of rows) for (const index of row.features.buckets) marked[index] = 1;

    const touched: Array<number> = [];

    for (let index = 0; index < InterestFeatures.SIZE; index++) if (marked[index] === 1) touched.push(index);

    for (let epoch = 0; epoch < EPOCHS; epoch++) {
      for (const index of touched) gradient[index] = 0;
      let errors = 0;

      for (const row of rows) {
        const error = (row.features.probability({ weights, bias }) - (row.positive ? 1 : 0)) * row.weight;

        errors += error;
        for (const index of row.features.buckets) {
          gradient[index] = (gradient[index] as number) + error * row.features.value;
        }
        for (const [index, rate] of row.features.pickRates.entries()) {
          const position = InterestFeatures.BUCKETS + index;

          gradient[position] = (gradient[position] as number) + error * rate;
        }
      }

      for (const index of touched) {
        const weight = weights[index] as number;
        const step = (gradient[index] as number) / total + L2 * weight;

        history[index] = (history[index] as number) + step ** 2;
        weights[index] = weight - (LEARNING_RATE * step) / (Math.sqrt(history[index]) + EPSILON);
      }

      const biasStep = errors / total;

      biasHistory += biasStep ** 2;
      bias -= (LEARNING_RATE * biasStep) / (Math.sqrt(biasHistory) + EPSILON);

      await Bun.sleep(0);
    }

    return { weights, bias };
  }

  // Mann-Whitney U: rank the scores, tied scores share their average rank (a tie counts as 0.5).
  private auc(scored: ReadonlyArray<{ positive: boolean; score: number }>): number | null {
    const groups = new Map<number, { count: number; positives: number }>();

    for (const item of scored.toSorted((a, b) => a.score - b.score)) {
      const group = groups.get(item.score) ?? { count: 0, positives: 0 };

      group.count += 1;
      group.positives += item.positive ? 1 : 0;
      groups.set(item.score, group);
    }

    const positives = scored.filter((item) => item.positive).length;
    const negatives = scored.length - positives;

    if (positives === 0 || negatives === 0) return null;

    let rank = 0;
    let positiveRanks = 0;

    for (const group of groups.values()) {
      positiveRanks += (rank + (group.count + 1) / 2) * group.positives;
      rank += group.count;
    }

    return (positiveRanks - (positives * (positives + 1)) / 2) / (positives * negatives);
  }
}
