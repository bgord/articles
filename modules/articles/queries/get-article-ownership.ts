import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleOwnership = {
  status: VO.ArticleStatusEnum;
  kind: VO.ArticleKindEnum;
  userId: Auth.VO.UserIdType;
  favorite: boolean;
};

export interface GetArticleOwnership {
  execute(articleId: VO.ArticleIdType): Promise<ArticleOwnership | null>;
}
