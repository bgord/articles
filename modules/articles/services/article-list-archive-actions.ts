import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Queries from "+articles/queries";
import type * as VO from "+articles/value-objects";
import { ArticleIsArchived } from "../invariants/article-is-archived";
import { ArticleIsFavorite } from "../invariants/article-is-favorite";
import { ArticleIsNotFavorite } from "../invariants/article-is-not-favorite";
import { ArticleIsRestorable } from "../invariants/article-is-restorable";
import { ArticleUrlIsUniqueAmongUnread } from "../invariants/article-url-is-unique-among-unread";

type ArticleListArchiveActionsFacts = {
  status: VO.ArticleStatusEnum;
  favorite: boolean;
  unreadUrlCount: tools.IntegerNonNegativeType;
};

export class ArticleListArchiveActions {
  constructor(private readonly facts: ArticleListArchiveActionsFacts) {}

  calculate(): Queries.ArticleArchiveItem<unknown>["actions"] {
    const archived = ArticleIsArchived.passes({ status: this.facts.status });

    return {
      restore: bg.ActionState.of(
        ArticleIsRestorable.passes({ status: this.facts.status }) &&
          ArticleUrlIsUniqueAmongUnread.passes({ count: this.facts.unreadUrlCount }),
      ),
      favoriteAdd: bg.ActionState.of(
        archived && ArticleIsNotFavorite.passes({ favorite: this.facts.favorite }),
      ),
      favoriteRemove: bg.ActionState.of(
        archived && ArticleIsFavorite.passes({ favorite: this.facts.favorite }),
      ),
    };
  }
}
