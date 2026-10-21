import type { Article } from "+articles/aggregates";
import type * as VO from "+articles/value-objects";

export interface ArticleRepositoryPort {
  load(id: VO.ArticleIdType): Promise<Article>;
  save(aggregate: Article): Promise<void>;
}
