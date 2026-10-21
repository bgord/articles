import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export interface ListArticleTitleBlacklist {
  execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<VO.ArticleTitleTokenType>>;
}
