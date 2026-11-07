import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleContent = {
  userId: Auth.VO.UserIdType;
  url: VO.ArticleUrlValueType;
  title: VO.ArticleTitleType | null;
  description: VO.ArticleDescriptionType | null;
  source: VO.ArticleSourceType;
};

export interface GetArticleContent {
  execute(articleId: VO.ArticleIdType): Promise<ArticleContent | null>;
}
