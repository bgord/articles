import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Queries from "+articles/queries";
import type * as VO from "+articles/value-objects";
import { ArticleIsRestorable } from "../invariants/article-is-restorable";
import { ArticleUrlIsUniqueAmongUnread } from "../invariants/article-url-is-unique-among-unread";

type ArticleListArchiveActionsFacts = {
  status: VO.ArticleStatusEnum;
  unreadUrlCount: tools.IntegerNonNegativeType;
};

export class ArticleListArchiveActions {
  constructor(private readonly facts: ArticleListArchiveActionsFacts) {}

  calculate(): Queries.ArticleArchiveItem<unknown>["actions"] {
    return {
      restore: bg.ActionState.of(
        ArticleIsRestorable.passes({ status: this.facts.status }) &&
          ArticleUrlIsUniqueAmongUnread.passes({ count: this.facts.unreadUrlCount }),
      ),
    };
  }
}
