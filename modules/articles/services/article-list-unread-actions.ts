import * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";
import * as VO from "+articles/value-objects";

type ArticleListUnreadActionsFacts = { url: VO.ArticleUrlValueType; source: Queries.ArticleListSource };

export class ArticleListUnreadActions {
  constructor(private readonly facts: ArticleListUnreadActionsFacts) {}

  calculate(): Queries.ArticleUnreadListItem["actions"] {
    const fromSameHostSource =
      this.facts.source.type === VO.ArticleSourceTypeEnum.rss &&
      new URL(this.facts.source.url.full).host === new URL(this.facts.url).host;

    return { sourceAdd: bg.ActionState.of(!fromSameHostSource) };
  }
}
