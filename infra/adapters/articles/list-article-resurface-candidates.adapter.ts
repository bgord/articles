// cSpell:ignore unixepoch
import type * as tools from "@bgord/tools";
import { and, eq, inArray, lt, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListArticleResurfaceCandidatesQueryDrizzle implements Articles.Queries.ListArticleResurfaceCandidates {
  async execute(
    userId: Auth.VO.UserIdType,
    day: tools.Day,
  ): Promise<ReadonlyArray<Articles.Queries.ArticleResurfaceCandidate>> {
    return db
      .select({
        articleId: Schema.articles.id,
        revision: Schema.articles.revision,
        createdAt: Schema.articles.createdAt,
      })
      .from(Schema.articles)
      .where(
        and(
          eq(Schema.articles.userId, userId),
          inArray(Schema.articles.status, [
            Articles.VO.ArticleStatusEnum.read,
            Articles.VO.ArticleStatusEnum.delivered,
          ]),
          lt(Schema.articles.createdAt, day.getStart().ms),
          sql`strftime('%m-%d', ${Schema.articles.createdAt} / 1000, 'unixepoch') = ${day.toIsoId().slice(5)}`,
        ),
      );
  }
}

export const ListArticleResurfaceCandidatesQuery = new ListArticleResurfaceCandidatesQueryDrizzle();
