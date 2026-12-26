import type * as Assessments from "+assessments";
import { InterestPickRates } from "./interest-pick-rates";

export type InterestLinearModel = { weights: Float32Array | Float64Array; bias: number };

const BUCKETS = 2 ** 18;

// Tokens: the host, lowercase headline words and adjacent word pairs, HTML tags stripped.
// Each token is hashed into a bucket; the article is the set of buckets with an L2-normalized binary value.
// The pick rates follow the buckets as dense features.
export class InterestFeatures {
  static readonly BUCKETS = BUCKETS;

  static readonly SIZE = BUCKETS + InterestPickRates.SIZE;

  private constructor(
    readonly buckets: Int32Array,
    readonly value: number,
    readonly pickRates: ReadonlyArray<number>,
  ) {}

  static from(article: Assessments.Ports.InterestArticle, pickRates: InterestPickRates): InterestFeatures {
    const words =
      article.text.headline
        .replaceAll(/<[^>]*>/g, " ")
        .toLowerCase()
        .match(/[\p{L}\p{N}]+/gu) ?? [];
    const tokens = [`host:${article.text.host}`];

    for (const [index, word] of words.entries()) {
      tokens.push(`word:${word}`);
      if (index + 1 < words.length) tokens.push(`pair:${word} ${words[index + 1]}`);
    }

    const buckets = Int32Array.from(new Set(tokens.map((token) => Bun.hash.crc32(token) % BUCKETS)));

    return new InterestFeatures(buckets, 1 / Math.sqrt(buckets.length), pickRates.features(article));
  }

  score(model: InterestLinearModel): number {
    let score = model.bias;

    for (const bucket of this.buckets) score += (model.weights[bucket] as number) * this.value;
    for (const [index, rate] of this.pickRates.entries()) {
      score += (model.weights[BUCKETS + index] as number) * rate;
    }

    return score;
  }

  probability(model: InterestLinearModel): number {
    return 1 / (1 + Math.exp(-this.score(model)));
  }
}
