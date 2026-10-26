import * as tools from "@bgord/tools";

export type SourceFailureRecord = { since: tools.TimestampValueType; error: string };

export type SourceFailureView = SourceFailureRecord & { alarming: boolean };

export class SourceFailure {
  static readonly ALARM_THRESHOLD = tools.Duration.Days(1);

  constructor(
    private readonly now: tools.Timestamp,
    private readonly failure: SourceFailureRecord | null,
  ) {}

  isAlarming(): boolean {
    if (this.failure === null) return false;

    return tools.Timestamp.fromValueSafe(this.failure.since).isBeforeOrEqual(
      this.now.subtract(SourceFailure.ALARM_THRESHOLD),
    );
  }

  view(): SourceFailureView | null {
    if (this.failure === null) return null;

    return { ...this.failure, alarming: this.isAlarming() };
  }
}
