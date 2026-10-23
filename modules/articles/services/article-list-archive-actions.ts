import * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";
import type * as VO from "+articles/value-objects";
import { ArticleIsDismissed } from "../invariants/article-is-dismissed";

type ArticleListArchiveActionsFacts = { status: VO.ArticleStatusEnum };

export class ArticleListArchiveActions {
  constructor(private readonly facts: ArticleListArchiveActionsFacts) {}

  calculate(): Queries.ArticleArchiveItem["actions"] {
    return { restore: bg.ActionState.of(ArticleIsDismissed.passes({ status: this.facts.status })) };
  }
}
