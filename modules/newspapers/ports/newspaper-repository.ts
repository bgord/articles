import type { Newspaper } from "+newspapers/aggregates";
import type * as VO from "+newspapers/value-objects";

export interface NewspaperRepositoryPort {
  load(id: VO.NewspaperIdType): Promise<Newspaper>;
  save(aggregate: Newspaper): Promise<void>;
}
