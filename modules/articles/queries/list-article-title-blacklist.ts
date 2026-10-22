import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleTitleBlacklistItem = {
  token: VO.ArticleTitleTokenType;
  createdAt: tools.TimestampValueType;
};

export type ArticleTitleBlacklistResponse = { data: ReadonlyArray<ArticleTitleBlacklistItem> };

export interface ListArticleTitleBlacklist {
  execute(userId: Auth.VO.UserIdType): Promise<ArticleTitleBlacklistResponse>;
}
