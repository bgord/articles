import type * as bg from "@bgord/bun";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type * as Auth from "+auth";
import * as Newspapers from "+newspapers";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class ListNewspapersQueryDrizzle implements Newspapers.Queries.ListNewspapers {
  static readonly LIMIT = 20;

  constructor(private readonly deps: Dependencies) {}

  async execute(userId: Auth.VO.UserIdType): Promise<Newspapers.Queries.NewspaperListResponse> {
    const newspapers = await db
      .select({
        id: Schema.newspapers.id,
        status: Schema.newspapers.status,
        createdAt: Schema.newspapers.createdAt,
      })
      .from(Schema.newspapers)
      .where(eq(Schema.newspapers.userId, userId))
      .orderBy(desc(Schema.newspapers.createdAt))
      .limit(ListNewspapersQueryDrizzle.LIMIT);

    const articles = await db
      .select({
        newspaperId: Schema.newspaperArticles.newspaperId,
        id: Schema.articles.id,
        url: Schema.articles.url,
        title: Schema.articles.title,
        status: Schema.articles.status,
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

    const status = new Newspapers.Services.NewspaperEffectiveStatus(this.deps.Clock.now());

    return {
      data: newspapers.map((newspaper) => ({
        id: newspaper.id,
        status: status.of(newspaper.status, newspaper.createdAt),
        createdAt: newspaper.createdAt,
        articles: articles
          .filter((article) => article.newspaperId === newspaper.id)
          .map(({ newspaperId: _, ...article }) => article),
      })),
    };
  }
}

export function createListNewspapersQuery(deps: Dependencies): Newspapers.Queries.ListNewspapers {
  return new ListNewspapersQueryDrizzle(deps);
}
