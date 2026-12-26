import type * as Auth from "+auth";
import type * as Queries from "+articles/queries";
import type * as VO from "+articles/value-objects";
import { ArticleBelongsToUser } from "../invariants/article-belongs-to-user";
import { ArticleFactsExist } from "../invariants/article-facts-exist";

type Dependencies = { GetArticleFactsQuery: Queries.GetArticleFacts };

export class OwnedArticleFacts {
  constructor(private readonly deps: Dependencies) {}

  async get(articleId: VO.ArticleIdType, requesterId: Auth.VO.UserIdType): Promise<Queries.ArticleFacts> {
    const { article } = ArticleFactsExist.enforce({
      article: await this.deps.GetArticleFactsQuery.execute(articleId),
    });
    ArticleBelongsToUser.enforce({ userId: article.userId, requesterId });

    return article;
  }
}
