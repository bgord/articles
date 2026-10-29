import type { SourceAlarmClickbaitHeavy } from "./source-alarm-clickbait-heavy";
import type { SourceAlarmFailing } from "./source-alarm-failing";
import type { SourceAlarmUnkept } from "./source-alarm-unkept";

export type SourceAlarm = SourceAlarmFailing | SourceAlarmUnkept | SourceAlarmClickbaitHeavy;

export interface SourceAlarmRule<T extends SourceAlarm = SourceAlarm> {
  alarm(): T | null;
}

export class SourceAlarms {
  static from(rules: ReadonlyArray<SourceAlarmRule>): Array<SourceAlarm> {
    return rules.flatMap((rule) => rule.alarm() ?? []);
  }
}
