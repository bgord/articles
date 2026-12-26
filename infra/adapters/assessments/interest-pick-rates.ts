import * as tools from "@bgord/tools";
import * as Articles from "+articles";
import * as Assessments from "+assessments";

type InterestPickTally = { picked: number; decided: number; at: tools.TimestampValueType };

export type InterestPickRatesSnapshot = {
  at: tools.TimestampValueType;
  tallies: ReadonlyArray<[string, InterestPickTally]>;
};

const HALF_LIVES = [tools.Duration.Days(30), tools.Duration.Days(180)];
const OVERALL = "overall";
const SUBJECTS_PER_ARTICLE = 2;
const FEATURES_PER_SUBJECT = 2;
const OVERALL_PRIOR = { picked: 1, decided: 3 };
const SUBJECT_PRIOR_WEIGHT = 4;
const RATE_SCALE = 0.4;
const EVIDENCE_SCALE = 0.15;

// How often the reader picked recently decided articles: overall, per host and per source.
// Every decision counts half as much after each half-life, a short and a long one.
// The rates are always as of one moment, which only moves forward.
export class InterestPickRates {
  static readonly SIZE = HALF_LIVES.length * (1 + SUBJECTS_PER_ARTICLE * FEATURES_PER_SUBJECT);

  private readonly tallies: Map<string, InterestPickTally>;

  private at: tools.TimestampValueType;

  constructor(snapshot: InterestPickRatesSnapshot) {
    this.at = snapshot.at;
    this.tallies = new Map(snapshot.tallies);
  }

  static startingAt(at: tools.TimestampValueType): InterestPickRates {
    return new InterestPickRates({ at, tallies: [] });
  }

  advanceTo(at: tools.TimestampValueType): void {
    this.at = at;
  }

  record(sample: Assessments.Ports.InterestTrainingSample): void {
    const picked = sample.label === Assessments.VO.InterestLabelEnum.positive ? 1 : 0;

    this.advanceTo(sample.decidedAt);

    for (const halfLife of HALF_LIVES) {
      for (const subject of [OVERALL, ...this.subjects(sample.article)]) {
        const tally = this.tally(halfLife, subject);

        this.tallies.set(this.key(halfLife, subject), {
          picked: tally.picked + picked,
          decided: tally.decided + 1,
          at: this.at,
        });
      }
    }
  }

  // Per half-life: the overall log-odds, then for the host and the source how far their log-odds are from it
  // and how many decisions back that up. Few decisions pull a subject towards the overall rate.
  features(article: Assessments.Ports.InterestArticle): ReadonlyArray<number> {
    return HALF_LIVES.flatMap((halfLife) => {
      const overall = this.tally(halfLife, OVERALL);
      const overallRate = (overall.picked + OVERALL_PRIOR.picked) / (overall.decided + OVERALL_PRIOR.decided);

      const subjects = this.subjects(article).flatMap((subject) => {
        const tally = this.tally(halfLife, subject);
        const rate =
          (tally.picked + SUBJECT_PRIOR_WEIGHT * overallRate) / (tally.decided + SUBJECT_PRIOR_WEIGHT);

        return [
          (this.logOdds(rate) - this.logOdds(overallRate)) * RATE_SCALE,
          Math.log1p(tally.decided) * EVIDENCE_SCALE,
        ];
      });

      return [this.logOdds(overallRate) * RATE_SCALE, ...subjects];
    });
  }

  snapshot(): InterestPickRatesSnapshot {
    return { at: this.at, tallies: [...this.tallies] };
  }

  private subjects(article: Assessments.Ports.InterestArticle): [host: string, source: string] {
    const source =
      article.source.type === Articles.VO.ArticleSourceTypeEnum.rss
        ? article.source.sourceId
        : article.source.type;

    return [`host:${article.text.host}`, `source:${source}`];
  }

  private tally(halfLife: tools.Duration, subject: string): Omit<InterestPickTally, "at"> {
    const tally = this.tallies.get(this.key(halfLife, subject));
    if (!tally) return { picked: 0, decided: 0 };

    const decay = 0.5 ** ((this.at - tally.at) / halfLife.ms);

    return { picked: tally.picked * decay, decided: tally.decided * decay };
  }

  private key(halfLife: tools.Duration, subject: string): string {
    return `${halfLife.days}:${subject}`;
  }

  private logOdds(rate: number): number {
    return Math.log(rate / (1 - rate));
  }
}
