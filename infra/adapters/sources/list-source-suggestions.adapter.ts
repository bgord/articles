import * as tools from "@bgord/tools";
import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import * as Articles from "+articles";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListSourceSuggestionsQueryDrizzle implements Sources.Queries.ListSourceSuggestions {
  async execute(userId: Auth.VO.UserIdType): Promise<ReadonlyArray<Sources.Queries.SourceSuggestion>> {
    const followed = await db
      .select({ url: Schema.sources.url })
      .from(Schema.sources)
      .where(eq(Schema.sources.userId, userId));

    const candidates = await db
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
      .leftJoin(
        Schema.sourceSuggestionDismissals,
        and(
          eq(Schema.sourceSuggestionDismissals.userId, Schema.articles.userId),
          eq(Schema.sourceSuggestionDismissals.host, Schema.articles.host),
        ),
      )
      .where(
        and(
          eq(Schema.articles.userId, userId),
          isNotNull(Schema.sourceFeedProbes.feedUrl),
          isNull(Schema.sourceSuggestionDismissals.host),
        ),
      )
      .groupBy(Schema.sourceFeedProbes.host);

    return Sources.Services.SourceSuggestions.from(
      candidates.flatMap((row) =>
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
      followed.map((source) => source.url),
    );
  }
}

export const ListSourceSuggestionsQuery = new ListSourceSuggestionsQueryDrizzle();
