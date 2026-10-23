import { and, asc, eq } from "drizzle-orm";
import * as Newspapers from "+newspapers";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetNewspaperToSendQueryDrizzle implements Newspapers.Queries.GetNewspaperToSend {
  async execute(
    newspaperId: Newspapers.VO.NewspaperIdType,
  ): Promise<Newspapers.Queries.NewspaperToSend | null> {
    const newspaper = await db.query.newspapers.findFirst({
      columns: { userId: true, createdAt: true },
      where: and(
        eq(Schema.newspapers.id, newspaperId),
        eq(Schema.newspapers.status, Newspapers.VO.NewspaperStatusEnum.scheduled),
      ),
    });

    if (!newspaper) return null;

    const articles = await db
      .select({
        articleId: Schema.articles.id,
        url: Schema.articles.url,
        readingTime: Schema.articles.readingTime,
      })
      .from(Schema.newspaperArticles)
      .innerJoin(
        Schema.articles,
        and(
          eq(Schema.articles.id, Schema.newspaperArticles.articleId),
          eq(Schema.articles.userId, newspaper.userId),
        ),
      )
      .where(eq(Schema.newspaperArticles.newspaperId, newspaperId))
      .orderBy(asc(Schema.articles.createdAt));

    return { ...newspaper, articles };
  }
}

export const GetNewspaperToSendQuery = new GetNewspaperToSendQueryDrizzle();
