import * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";
import type { SourceAlarmRule } from "./source-alarms";

export type SourceCrawlFailureRecord = { since: tools.TimestampValueType; error: string };

export type SourceAlarmFailing = SourceCrawlFailureRecord & { kind: VO.SourceAlarmKindEnum.failing };

export class SourceAlarmFailingRule implements SourceAlarmRule<SourceAlarmFailing> {
  static readonly THRESHOLD = tools.Duration.Days(1);

  constructor(
    private readonly now: tools.Timestamp,
    private readonly failure: SourceCrawlFailureRecord | null,
  ) {}

  alarm(): SourceAlarmFailing | null {
    if (this.failure === null) return null;

    const alarming = tools.Timestamp.fromValueSafe(this.failure.since).isBeforeOrEqual(
      this.now.subtract(SourceAlarmFailingRule.THRESHOLD),
    );
    if (!alarming) return null;

    return { kind: VO.SourceAlarmKindEnum.failing, ...this.failure };
  }
}
