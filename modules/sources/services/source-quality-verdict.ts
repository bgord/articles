import type * as tools from "@bgord/tools";
import * as VO from "+sources/value-objects";

export class SourceQualityVerdict {
  static readonly HIGH_THRESHOLD = 60;
  static readonly MID_THRESHOLD = 25;

  static from(quality: tools.IntegerNonNegativeType | null): VO.SourceQualityVerdictEnum {
    if (quality === null) return VO.SourceQualityVerdictEnum.new;
    if (quality >= SourceQualityVerdict.HIGH_THRESHOLD) return VO.SourceQualityVerdictEnum.high;
    if (quality >= SourceQualityVerdict.MID_THRESHOLD) return VO.SourceQualityVerdictEnum.mid;
    return VO.SourceQualityVerdictEnum.low;
  }
}
