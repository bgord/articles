import type * as VO from "+sources/value-objects";

export class SourceIconPath {
  static of(sourceId: VO.SourceIdType, contentType: string | null | undefined): string | null {
    return contentType ? `/api/sources/${sourceId}/icon` : null;
  }
}
