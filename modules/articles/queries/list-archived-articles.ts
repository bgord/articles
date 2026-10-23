import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";
import type { ArticleListItem } from "./list-unread-articles";

export type ArticleArchiveItem = ArticleListItem & {
  status: VO.ArticleStatusEnum;
  updatedAt: tools.TimestampValueType;
  actions: { restore: bg.ActionState };
};

export type ArticleArchivePage = {
  entries: ReadonlyArray<ArticleArchiveItem>;
  next: VO.ArticleArchiveCursorType | null;
};

export type ArticleArchivePageConfig = {
  status?: VO.ArticleArchiveStatusType;
  search?: VO.ArticleArchiveSearchType;
  before?: VO.ArticleArchiveCursorType;
  limit: tools.IntegerPositiveType;
};

export type ArticleArchiveResponse = { data: ArticleArchivePage };

export interface ListArchivedArticles {
  execute(userId: Auth.VO.UserIdType, config: ArticleArchivePageConfig): Promise<ArticleArchiveResponse>;
}
