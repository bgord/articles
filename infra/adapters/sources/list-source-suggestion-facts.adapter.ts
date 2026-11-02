import * as tools from "@bgord/tools";
import { and, eq, isNotNull, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListSourceSuggestionFactsQueryDrizzle implements Sources.Queries.ListSourceSuggestionFacts {
  async execute(userId: Auth.VO.UserIdType): Promise<Sources.Queries.SourceSuggestionFacts> {
    const hosts = await db
      .select({
        host: Schema.sourceFeedProbes.host,
        feedUrl: Schema.sourceFeedProbes.feedUrl,
        total: sql<number>`count(*)`,
        unread: sql<number>`count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.unread} then 1 end)`,
        read: sql<number>`count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.read} then 1 end)`,
        delivered: sql<number>`count(case when ${Schema.articles.status} = ${Articles.VO.ArticleStatusEnum.delivered} then 1 end)`,
      })
      .from(Schema.articles)
      .innerJoin(Schema.sourceFeedProbes, eq(Schema.sourceFeedProbes.host, Schema.articles.host))
      .where(and(eq(Schema.articles.userId, userId), isNotNull(Schema.sourceFeedProbes.feedUrl)))
      .groupBy(Schema.sourceFeedProbes.host);

    const followed = await db
      .select({ url: Schema.sources.url })
      .from(Schema.sources)
      .where(eq(Schema.sources.userId, userId));

    const dismissed = await db
      .select({ host: Schema.sourceSuggestionDismissals.host })
      .from(Schema.sourceSuggestionDismissals)
      .where(eq(Schema.sourceSuggestionDismissals.userId, userId));

    return {
      hosts: hosts.flatMap((row) =>
        row.feedUrl === null
          ? []
          : [
              {
                host: row.host,
                feedUrl: row.feedUrl,
                articles: {
                  total: tools.Int.nonNegative(row.total),
                  unread: tools.Int.nonNegative(row.unread),
                  read: tools.Int.nonNegative(row.read),
                  delivered: tools.Int.nonNegative(row.delivered),
                },
              },
            ],
      ),
      followed: followed.map((source) => source.url),
      dismissed: new Set(dismissed.map((dismissal) => dismissal.host)),
    };
  }
}

export const ListSourceSuggestionFactsQuery = new ListSourceSuggestionFactsQueryDrizzle();
