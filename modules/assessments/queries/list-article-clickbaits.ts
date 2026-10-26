// cSpell:ignore clickbaits
import type * as Articles from "+articles";
import type * as Auth from "+auth";

export interface ListArticleClickbaits {
  execute(
    userId: Auth.VO.UserIdType,
    articleIds: ReadonlyArray<Articles.VO.ArticleIdType>,
  ): Promise<ReadonlyMap<Articles.VO.ArticleIdType, boolean>>;
}
