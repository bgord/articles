import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleHostBlacklistItem = {
  host: VO.ArticleHostType;
  createdAt: tools.TimestampValueType;
};

export type ArticleHostBlacklistResponse = { data: ReadonlyArray<ArticleHostBlacklistItem> };

export interface ListArticleHostBlacklist {
  execute(userId: Auth.VO.UserIdType): Promise<ArticleHostBlacklistResponse>;
}
