import * as tools from "@bgord/tools";
import { and, gt, inArray } from "drizzle-orm";
import type * as Newspapers from "+newspapers";
import type * as ArticlesVO from "+articles/value-objects";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetReservedArticleCountQueryDrizzle implements Newspapers.Queries.GetReservedArticleCount {
  async execute(
    articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>,
    since: tools.Timestamp,
  ): Promise<tools.IntegerNonNegativeType> {
    const count = await db.$count(
      Schema.articles,
      and(inArray(Schema.articles.id, [...articleIds]), gt(Schema.articles.reservedAt, since.ms)),
    );

    return tools.Int.nonNegative(count);
  }
}

export const GetReservedArticleCountQuery = new GetReservedArticleCountQueryDrizzle();
