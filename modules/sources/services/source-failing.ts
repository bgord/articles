import * as tools from "@bgord/tools";

export class SourceFailing {
  static readonly ALARM_THRESHOLD = tools.Duration.Days(1);

  constructor(
    private readonly now: tools.Timestamp,
    private readonly since: tools.TimestampValueType | null,
  ) {}

  isAlarming(): boolean {
    if (this.since === null) return false;

    return tools.Timestamp.fromValueSafe(this.since).isBeforeOrEqual(
      this.now.subtract(SourceFailing.ALARM_THRESHOLD),
    );
  }
}
