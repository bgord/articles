import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleFacts = {
  status: VO.ArticleStatusEnum;
  kind: VO.ArticleKindEnum;
  userId: Auth.VO.UserIdType;
  favorite: boolean;
};

export interface GetArticleFacts {
  execute(articleId: VO.ArticleIdType): Promise<ArticleFacts | null>;
}
