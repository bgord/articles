import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleResurfaceCandidate = {
  articleId: VO.ArticleIdType;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
};

export interface ListArticleResurfaceCandidates {
  execute(userId: Auth.VO.UserIdType, day: tools.Day): Promise<ReadonlyArray<ArticleResurfaceCandidate>>;
}
