import * as tools from "@bgord/tools";

export type SourceCrawlFailureRecord = { since: tools.TimestampValueType; error: string };

export type SourceCrawlFailureView = SourceCrawlFailureRecord & { alarming: boolean };

export class SourceCrawlFailure {
  static readonly ALARM_THRESHOLD = tools.Duration.Days(1);

  constructor(
    private readonly now: tools.Timestamp,
    private readonly failure: SourceCrawlFailureRecord | null,
  ) {}

  isAlarming(): boolean {
    if (this.failure === null) return false;

    return tools.Timestamp.fromValueSafe(this.failure.since).isBeforeOrEqual(
      this.now.subtract(SourceCrawlFailure.ALARM_THRESHOLD),
    );
  }

  view(): SourceCrawlFailureView | null {
    if (this.failure === null) return null;

    return { ...this.failure, alarming: this.isAlarming() };
  }
}
