import * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";
import type * as VO from "+articles/value-objects";
import { ArticleIsArchived } from "../invariants/article-is-archived";
import { ArticleIsFavorite } from "../invariants/article-is-favorite";
import { ArticleIsNotFavorite } from "../invariants/article-is-not-favorite";
import { ArticleIsRestorable } from "../invariants/article-is-restorable";

type ArticleListArchiveActionsFacts = { status: VO.ArticleStatusEnum; favorite: boolean };

export class ArticleListArchiveActions {
  constructor(private readonly facts: ArticleListArchiveActionsFacts) {}

  calculate(): Queries.ArticleArchiveItem<unknown>["actions"] {
    const archived = ArticleIsArchived.passes({ status: this.facts.status });

    return {
      restore: bg.ActionState.of(ArticleIsRestorable.passes({ status: this.facts.status })),
      favoriteAdd: bg.ActionState.of(
        archived && ArticleIsNotFavorite.passes({ favorite: this.facts.favorite }),
      ),
      favoriteRemove: bg.ActionState.of(
        archived && ArticleIsFavorite.passes({ favorite: this.facts.favorite }),
      ),
    };
  }
}
