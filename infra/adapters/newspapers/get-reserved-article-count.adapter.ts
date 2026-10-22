import * as tools from "@bgord/tools";
import { and, countDistinct, eq, gt, inArray } from "drizzle-orm";
import * as Newspapers from "+newspapers";
import type * as ArticlesVO from "+articles/value-objects";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetReservedArticleCountQueryDrizzle implements Newspapers.Queries.GetReservedArticleCount {
  async execute(
    articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>,
    since: tools.Timestamp,
  ): Promise<tools.IntegerNonNegativeType> {
    const [row] = await db
      .select({ count: countDistinct(Schema.newspaperArticles.articleId) })
      .from(Schema.newspaperArticles)
      .innerJoin(Schema.newspapers, eq(Schema.newspapers.id, Schema.newspaperArticles.newspaperId))
      .where(
        and(
          inArray(Schema.newspaperArticles.articleId, [...articleIds]),
          eq(Schema.newspapers.status, Newspapers.VO.NewspaperStatusEnum.scheduled),
          gt(Schema.newspapers.createdAt, since.ms),
        ),
      );

    return tools.Int.nonNegative(row?.count ?? 0);
  }
}

export const GetReservedArticleCountQuery = new GetReservedArticleCountQueryDrizzle();
