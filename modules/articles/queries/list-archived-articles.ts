import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";
import type { ArticleListItem } from "./list-unread-articles";

export type ArticleArchiveItem<Source> = ArticleListItem<Source> & {
  status: VO.ArticleStatusEnum;
  favorite: boolean;
  updatedAt: tools.TimestampValueType;
  searchReveal: VO.ArticleArchiveSearchRevealEnum | null;
  actions: { restore: bg.ActionState };
};

export type ArticleArchiveCursor = { updatedAt: tools.TimestampValueType; id: VO.ArticleIdType };

export type ArticleArchivePage<Source> = bg.Page<ArticleArchiveItem<Source>, ArticleArchiveCursor>;

export type ArticleArchivePageConfig = {
  status?: VO.ArticleArchiveStatusType;
  favorite?: VO.ArticleArchiveFavoriteType;
  search?: VO.ArticleArchiveSearchType;
  cursor?: ArticleArchiveCursor;
  limit: tools.IntegerPositiveType;
};

export type ArticleArchiveResponse<Source> = { data: ArticleArchivePage<Source> };

export interface ListArchivedArticles<Source> {
  execute(
    userId: Auth.VO.UserIdType,
    config: ArticleArchivePageConfig,
  ): Promise<ArticleArchiveResponse<Source>>;
}
