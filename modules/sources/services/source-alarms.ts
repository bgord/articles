import type { SourceFailingAlarm } from "./source-failing-alarm";
import type { SourceUnkeptAlarm } from "./source-unkept-alarm";

export type SourceAlarm = SourceFailingAlarm | SourceUnkeptAlarm;

export interface SourceAlarmRule<T extends SourceAlarm = SourceAlarm> {
  alarm(): T | null;
}

export class SourceAlarms {
  static from(rules: ReadonlyArray<SourceAlarmRule>): Array<SourceAlarm> {
    return rules.flatMap((rule) => rule.alarm() ?? []);
  }
}
