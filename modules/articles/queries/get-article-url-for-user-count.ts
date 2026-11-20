import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export interface GetArticleUrlForUserCount {
  execute(
    userId: Auth.VO.UserIdType,
    urls: Array<VO.ArticleUrlValueType>,
    status?: VO.ArticleStatusEnum,
  ): Promise<tools.IntegerNonNegativeType>;
}
