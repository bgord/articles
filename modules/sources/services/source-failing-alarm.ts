import * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";
import type { SourceAlarmRule } from "./source-alarms";

export type SourceCrawlFailureRecord = { since: tools.TimestampValueType; error: string };

export type SourceFailingAlarm = SourceCrawlFailureRecord & { kind: VO.SourceAlarmKindEnum.failing };

export class SourceFailingAlarmRule implements SourceAlarmRule<SourceFailingAlarm> {
  static readonly THRESHOLD = tools.Duration.Days(1);

  constructor(
    private readonly now: tools.Timestamp,
    private readonly failure: SourceCrawlFailureRecord | null,
  ) {}

  alarm(): SourceFailingAlarm | null {
    if (this.failure === null) return null;

    const alarming = tools.Timestamp.fromValueSafe(this.failure.since).isBeforeOrEqual(
      this.now.subtract(SourceFailingAlarmRule.THRESHOLD),
    );
    if (!alarming) return null;

    return { kind: VO.SourceAlarmKindEnum.failing, ...this.failure };
  }
}
