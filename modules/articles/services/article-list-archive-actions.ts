import * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";
import type * as VO from "+articles/value-objects";
import { ArticleIsRestorable } from "../invariants/article-is-restorable";

type ArticleListArchiveActionsFacts = { status: VO.ArticleStatusEnum };

export class ArticleListArchiveActions {
  constructor(private readonly facts: ArticleListArchiveActionsFacts) {}

  calculate(): Queries.ArticleArchiveItem<unknown>["actions"] {
    return { restore: bg.ActionState.of(ArticleIsRestorable.passes({ status: this.facts.status })) };
  }
}
