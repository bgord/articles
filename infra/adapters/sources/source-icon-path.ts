import type * as VO from "+sources/value-objects";

export class SourceIconPath {
  static of(sourceId: VO.SourceIdType): string {
    return `/api/sources/${sourceId}/icon`;
  }
}
