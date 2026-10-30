import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

const NewspaperArticleInclusion = v.enum(Newspapers.VO.NewspaperArticleInclusionOptions);

class ListNewspapersQueryDrizzle implements Newspapers.Queries.ListNewspapers {
  async execute(
    userId: Auth.VO.UserIdType,
    config: Newspapers.Queries.NewspaperPageConfig,
  ): Promise<Newspapers.Queries.NewspaperListResponse> {
    const newspapers = await db.query.newspapers.findMany({
      columns: { id: true, status: true, reason: true, createdAt: true },
      where: and(
        eq(Schema.newspapers.userId, userId),
        config.cursor
          ? sql`(${Schema.newspapers.createdAt}, ${Schema.newspapers.id})
              < (${config.cursor.createdAt}, ${config.cursor.id})`
          : undefined,
      ),
      orderBy: [desc(Schema.newspapers.createdAt), desc(Schema.newspapers.id)],
      limit: bg.Page.take(config.limit),
    });

    const count = await db.$count(Schema.newspapers, eq(Schema.newspapers.userId, userId));

    const articles = await db
      .select({
        newspaperId: Schema.newspaperArticles.newspaperId,
        id: Schema.articles.id,
        title: Schema.articles.title,
        url: Schema.articles.url,
        inclusion: Schema.newspaperArticles.inclusion,
      })
      .from(Schema.newspaperArticles)
      .innerJoin(
        Schema.articles,
        and(eq(Schema.articles.id, Schema.newspaperArticles.articleId), eq(Schema.articles.userId, userId)),
      )
      .where(
        inArray(
          Schema.newspaperArticles.newspaperId,
          newspapers.map((newspaper) => newspaper.id),
        ),
      )
      .orderBy(asc(Schema.articles.createdAt));

    const entries = newspapers.map((newspaper): Newspapers.Queries.NewspaperListItem => {
      const rows = articles.filter((article) => article.newspaperId === newspaper.id);
      const list = rows.map((row) => ({ id: row.id, title: row.title, url: row.url }));

      switch (newspaper.status) {
        case Newspapers.VO.NewspaperStatusEnum.scheduled:
          return {
            id: newspaper.id,
            status: newspaper.status,
            createdAt: newspaper.createdAt,
            articles: list,
          };
        case Newspapers.VO.NewspaperStatusEnum.sent:
          return {
            id: newspaper.id,
            status: newspaper.status,
            createdAt: newspaper.createdAt,
            articles: rows.map((row) => ({
              id: row.id,
              title: row.title,
              url: row.url,
              inclusion: v.parse(NewspaperArticleInclusion, row.inclusion),
            })),
          };
        case Newspapers.VO.NewspaperStatusEnum.failed:
          return {
            id: newspaper.id,
            status: newspaper.status,
            reason: v.parse(Newspapers.VO.NewspaperFailureReason, newspaper.reason),
            createdAt: newspaper.createdAt,
            articles: list,
          };
      }
    });

    return {
      data: bg.Page.of(entries, config.limit, (entry) => ({ createdAt: entry.createdAt, id: entry.id })),
      count: tools.Int.nonNegative(count),
    };
  }
}

export const ListNewspapersQuery = new ListNewspapersQueryDrizzle();
