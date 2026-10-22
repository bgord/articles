import type { Source } from "+sources/aggregates";
import type * as VO from "+sources/value-objects";

export interface SourceRepositoryPort {
  load(id: VO.SourceIdType): Promise<Source>;
  save(aggregate: Source): Promise<void>;
}
