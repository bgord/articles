import type * as Articles from "+articles";
import type * as Auth from "+auth";

export type ArticleClickbait = {
  articleId: Articles.VO.ArticleIdType;
  userId: Auth.VO.UserIdType;
  clickbait: boolean;
};

export interface ArticleClickbaitRepositoryPort {
  save(clickbait: ArticleClickbait): Promise<void>;
}
