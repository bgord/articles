import * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";
import type { SourceAlarmRule } from "./source-alarms";
import { SourceQuality } from "./source-quality";

export type SourceUnkeptAlarm = {
  kind: VO.SourceAlarmKindEnum.unkept;
  considered: tools.IntegerNonNegativeType;
  window: tools.IntegerPositiveType;
};

export class SourceUnkeptAlarmRule implements SourceAlarmRule<SourceUnkeptAlarm> {
  static readonly CONSIDERED_THRESHOLD = 10;

  constructor(private readonly quality: SourceQuality) {}

  alarm(): SourceUnkeptAlarm | null {
    const considered = this.quality.considered();

    if (considered < SourceUnkeptAlarmRule.CONSIDERED_THRESHOLD || this.quality.kept() > 0) return null;

    return {
      kind: VO.SourceAlarmKindEnum.unkept,
      considered,
      window: tools.Int.positive(SourceQuality.WINDOW.days),
    };
  }
}
