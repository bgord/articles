import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as ArticlesVO from "+articles/value-objects";
import type * as VO from "+newspapers/value-objects";

export type NewspaperListArticle = {
  id: ArticlesVO.ArticleIdType;
  title: ArticlesVO.ArticleTitleType | null;
  url: ArticlesVO.ArticleUrlValueType;
};

export type NewspaperListSentArticle = NewspaperListArticle & {
  inclusion: VO.NewspaperArticleInclusionOptions;
};

export type NewspaperListItem =
  | {
      id: VO.NewspaperIdType;
      status: VO.NewspaperStatusEnum.scheduled;
      createdAt: tools.TimestampValueType;
      articles: ReadonlyArray<NewspaperListArticle>;
    }
  | {
      id: VO.NewspaperIdType;
      status: VO.NewspaperStatusEnum.sent;
      createdAt: tools.TimestampValueType;
      articles: ReadonlyArray<NewspaperListSentArticle>;
    }
  | {
      id: VO.NewspaperIdType;
      status: VO.NewspaperStatusEnum.failed;
      reason: VO.NewspaperFailureReasonType;
      createdAt: tools.TimestampValueType;
      articles: ReadonlyArray<NewspaperListArticle>;
    };

export type NewspaperPage = bg.Page<NewspaperListItem, VO.NewspaperCursorType>;

export type NewspaperPageConfig = { cursor?: VO.NewspaperCursorType; limit: tools.IntegerPositiveType };

export type NewspaperListResponse = { data: NewspaperPage; count: tools.IntegerNonNegativeType };

export interface ListNewspapers {
  execute(userId: Auth.VO.UserIdType, config: NewspaperPageConfig): Promise<NewspaperListResponse>;
}
