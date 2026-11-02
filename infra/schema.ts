/* cSpell:disable */

import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import { relations, sql } from "drizzle-orm";
import { index, integer, primaryKey, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { ArticleDescriptionType } from "../modules/articles/value-objects/article-description";
import type { ArticleHostType } from "../modules/articles/value-objects/article-host";
import type { ArticleIdType } from "../modules/articles/value-objects/article-id";
import { ArticleKindEnum } from "../modules/articles/value-objects/article-kind";
import { ArticleSourceTypeEnum } from "../modules/articles/value-objects/article-source-type";
import { ArticleStatusEnum } from "../modules/articles/value-objects/article-status";
import type { ArticleTitleType } from "../modules/articles/value-objects/article-title";
import type { ArticleTitleTokenType } from "../modules/articles/value-objects/article-title-token";
import type { ArticleUrlValueType } from "../modules/articles/value-objects/article-url-value";
import type { InterestModelVersionType } from "../modules/assessments/value-objects/interest-model-version";
import type { ProbabilityType } from "../modules/assessments/value-objects/probability";
import type { UserIdType } from "../modules/auth/value-objects/user-id";
import { NewspaperArticleInclusionOptions } from "../modules/newspapers/value-objects/newspaper-article-inclusion-options";
import { NewspaperFailureReasonOptions } from "../modules/newspapers/value-objects/newspaper-failure-reason-options";
import type { NewspaperIdType } from "../modules/newspapers/value-objects/newspaper-id";
import { NewspaperStatusEnum } from "../modules/newspapers/value-objects/newspaper-status";
import { WeeklySummaryStatusEnum } from "../modules/notifications/value-objects/weekly-summary-status";
import type { SourceHostType } from "../modules/sources/value-objects/source-host";
import type { SourceIdType } from "../modules/sources/value-objects/source-id";
import { SourceStatusEnum } from "../modules/sources/value-objects/source-status";
import { SourceSuggestionStatusEnum } from "../modules/sources/value-objects/source-suggestion-status";
import type { SourceTitleType } from "../modules/sources/value-objects/source-title";
import type { SourceUrlType } from "../modules/sources/value-objects/source-url";

const id = text("id", { length: 36 })
  .primaryKey()
  .$defaultFn(() => crypto.randomUUID());

const identifier = <T extends string>() =>
  text("id", { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID())
    .$type<T>();

const timestamp = (name: string) => integer(name, { mode: "number" }).$type<tools.TimestampValueType>();

const toEnumList = (value: Record<string, string>) => {
  const [first, ...rest] = Object.keys(value);

  if (first === undefined) throw new Error("Enum list cannot be empty");

  return { enum: [first, ...rest] satisfies [string, ...ReadonlyArray<string>] };
};

export const events = sqliteTable(
  "events",
  {
    id: identifier<bg.UUIDType>(),
    correlationId: text("correlationId").notNull().$type<bg.CorrelationIdType>(),
    createdAt: integer("createdAt")
      .default(sql`now`)
      .notNull(),
    name: text("name").notNull(),
    stream: text("stream").notNull().$type<bg.EventStreamType>(),
    version: integer("version").notNull(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    commit: text("commit").notNull().$type<bg.CommitShaValueType>(),
    payload: text("payload").notNull(),
  },
  (table) => [
    index("stream_idx").on(table.stream),
    uniqueIndex("stream_revision_uidx").on(table.stream, table.revision),
  ],
);

export const userPreferences = sqliteTable(
  "user_preferences",
  {
    id,
    userId: text("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" })
      .$type<UserIdType>(),
    // NOTE: length 2 is a legacy artifact of passing SupportedLanguages here; kept to avoid DDL drift
    preference: text("preference", {
      length: 2,
      enum: ["language", "weekly_summary", "unread_reminder", "newspaper_delivery_email"],
    }).notNull(),
    value: text("value").notNull(),
    updatedAt: timestamp("updatedAt").notNull(),
  },
  (table) => [
    uniqueIndex("user_preferences_userId_preference_uidx").on(table.userId, table.preference),
    index("user_preferences_userId_idx").on(table.userId),
    index("user_preferences_preference_idx").on(table.preference),
  ],
);

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, { fields: [userPreferences.userId], references: [users.id] }),
}));

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$type<UserIdType>(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .$defaultFn(() => !1)
    .notNull(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" })
    // biome-ignore lint: lint/style/noRestrictedGlobals
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    // biome-ignore lint: lint/style/noRestrictedGlobals
    .$defaultFn(() => new Date())
    .notNull(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [index("sessions_userId_idx").on(table.userId)],
);

export const accounts = sqliteTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
    scope: text("scope"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("accounts_userId_idx").on(table.userId)],
);

export const verifications = sqliteTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  // biome-ignore lint: lint/style/noRestrictedGlobals
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const articles = sqliteTable(
  "articles",
  {
    id: identifier<ArticleIdType>(),
    url: text("url").notNull().$type<ArticleUrlValueType>(),
    host: text("host").notNull().$type<ArticleHostType>(),
    commentsUrl: text("commentsUrl").$type<ArticleUrlValueType>(),
    title: text("title").$type<ArticleTitleType>(),
    description: text("description").$type<ArticleDescriptionType>(),
    readingTime: integer("readingTime").$type<tools.IntegerPositiveType>(),
    kind: text("kind", toEnumList(ArticleKindEnum))
      .notNull()
      .default(ArticleKindEnum.article)
      .$type<ArticleKindEnum>(),
    source: text("source", toEnumList(ArticleSourceTypeEnum)).notNull().$type<ArticleSourceTypeEnum>(),
    sourceId: text("sourceId", { length: 36 }).$type<bg.UUIDType>(),
    status: text("status", toEnumList(ArticleStatusEnum)).notNull().$type<ArticleStatusEnum>(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    reservedBy: text("reservedBy", { length: 36 }).$type<NewspaperIdType>(),
    reservedAt: timestamp("reservedAt"),
    createdAt: timestamp("createdAt").notNull(),
    updatedAt: timestamp("updatedAt").notNull(),
  },
  (table) => [
    index("articles_userId_status_createdAt_idx").on(table.userId, table.status, table.createdAt),
    index("articles_userId_status_updatedAt_id_idx").on(
      table.userId,
      table.status,
      table.updatedAt,
      table.id,
    ),
    index("articles_userId_url_idx").on(table.userId, table.url),
    index("articles_sourceId_createdAt_id_idx").on(table.sourceId, table.createdAt, table.id),
    index("articles_userId_sourceId_host_status_idx").on(
      table.userId,
      table.sourceId,
      table.host,
      table.status,
    ),
  ],
);

export const articlesRelations = relations(articles, ({ one }) => ({
  rssSource: one(sources, { fields: [articles.sourceId], references: [sources.id] }),
  favorite: one(articleFavorites, { fields: [articles.id], references: [articleFavorites.articleId] }),
}));

export const sources = sqliteTable(
  "sources",
  {
    id: identifier<SourceIdType>(),
    url: text("url").notNull().$type<SourceUrlType>(),
    title: text("title").$type<SourceTitleType>(),
    status: text("status", toEnumList(SourceStatusEnum)).notNull().$type<SourceStatusEnum>(),
    revision: integer("revision").notNull().default(0).$type<tools.RevisionValueType>(),
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    createdAt: timestamp("createdAt").notNull(),
    updatedAt: timestamp("updatedAt").notNull(),
  },
  (table) => [
    index("sources_userId_status_idx").on(table.userId, table.status),
    index("sources_userId_url_idx").on(table.userId, table.url),
  ],
);

export const sourceCrawlFailures = sqliteTable("source_crawl_failures", {
  sourceId: text("sourceId", { length: 36 }).primaryKey().$type<SourceIdType>(),
  failingSince: timestamp("failingSince").notNull(),
  lastFailedAt: timestamp("lastFailedAt").notNull(),
  lastCorrelationId: text("lastCorrelationId").notNull().$type<bg.CorrelationIdType>(),
  lastError: text("lastError").notNull(),
});

export const sourceFeedProbes = sqliteTable("source_feed_probes", {
  host: text("host").primaryKey().$type<SourceHostType>(),
  feedUrl: text("feedUrl").$type<SourceUrlType>(),
  checkedAt: timestamp("checkedAt").notNull(),
});

export const titleBlacklist = sqliteTable(
  "title_blacklist",
  {
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    token: text("token").notNull().$type<ArticleTitleTokenType>(),
    createdAt: timestamp("createdAt").notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.token] })],
);

export const sourceSuggestions = sqliteTable(
  "source_suggestions",
  {
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    host: text("host").notNull().$type<SourceHostType>(),
    feedUrl: text("feedUrl").notNull().$type<SourceUrlType>(),
    read: integer("read").notNull().$type<tools.IntegerNonNegativeType>(),
    considered: integer("considered").notNull().$type<tools.IntegerNonNegativeType>(),
    status: text("status", toEnumList(SourceSuggestionStatusEnum))
      .notNull()
      .$type<SourceSuggestionStatusEnum>(),
    createdAt: timestamp("createdAt").notNull(),
    updatedAt: timestamp("updatedAt").notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.host] })],
);

export const hostBlacklist = sqliteTable(
  "host_blacklist",
  {
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    host: text("host").notNull().$type<ArticleHostType>(),
    createdAt: timestamp("createdAt").notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.host] })],
);

export const statisticsDaily = sqliteTable(
  "statistics_daily",
  {
    id,
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    day: text("day").notNull().$type<tools.DayIsoIdType>(),
    added: integer("added").notNull().default(0),
    opened: integer("opened").notNull().default(0),
    read: integer("read").notNull().default(0),
    dismissed: integer("dismissed").notNull().default(0),
    delivered: integer("delivered").notNull().default(0),
  },
  (table) => [uniqueIndex("statistics_daily_userId_day_uidx").on(table.userId, table.day)],
);

export const weeklySummaries = sqliteTable(
  "weekly_summaries",
  {
    id,
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    weekIsoId: text("weekIsoId").notNull().$type<tools.WeekIsoIdType>(),
    status: text("status", toEnumList(WeeklySummaryStatusEnum)).notNull().$type<WeeklySummaryStatusEnum>(),
    createdAt: timestamp("createdAt").notNull(),
  },
  (table) => [uniqueIndex("weekly_summaries_userId_weekIsoId_uidx").on(table.userId, table.weekIsoId)],
);

export const newspapers = sqliteTable(
  "newspapers",
  {
    id: identifier<NewspaperIdType>(),
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    status: text("status", toEnumList(NewspaperStatusEnum)).notNull().$type<NewspaperStatusEnum>(),
    reason: text("reason", toEnumList(NewspaperFailureReasonOptions)).$type<NewspaperFailureReasonOptions>(),
    createdAt: timestamp("createdAt").notNull(),
    updatedAt: timestamp("updatedAt").notNull(),
  },
  (table) => [index("newspapers_userId_createdAt_idx").on(table.userId, table.createdAt)],
);

export const newspaperArticles = sqliteTable(
  "newspaper_articles",
  {
    newspaperId: text("newspaperId", { length: 36 }).notNull().$type<NewspaperIdType>(),
    articleId: text("articleId", { length: 36 }).notNull().$type<ArticleIdType>(),
    inclusion: text(
      "inclusion",
      toEnumList(NewspaperArticleInclusionOptions),
    ).$type<NewspaperArticleInclusionOptions>(),
  },
  (table) => [
    primaryKey({ columns: [table.newspaperId, table.articleId] }),
    index("newspaper_articles_articleId_idx").on(table.articleId),
  ],
);

export const articleInterests = sqliteTable(
  "article_interests",
  {
    articleId: text("articleId", { length: 36 }).primaryKey().$type<ArticleIdType>(),
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    probability: real("probability").notNull().$type<ProbabilityType>(),
    modelVersion: integer("modelVersion").notNull().$type<InterestModelVersionType>(),
    predictedAt: timestamp("predictedAt").notNull(),
  },
  (table) => [index("article_interests_userId_idx").on(table.userId)],
);

export const articleClickbaits = sqliteTable(
  "article_clickbaits",
  {
    articleId: text("articleId", { length: 36 }).primaryKey().$type<ArticleIdType>(),
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    clickbait: integer("clickbait", { mode: "boolean" }).notNull(),
    assessedAt: timestamp("assessedAt").notNull(),
  },
  (table) => [index("article_clickbaits_userId_idx").on(table.userId)],
);

export const articleOpens = sqliteTable(
  "article_opens",
  {
    articleId: text("articleId", { length: 36 }).primaryKey().$type<ArticleIdType>(),
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    firstOpenedAt: timestamp("firstOpenedAt").notNull(),
  },
  (table) => [index("article_opens_userId_idx").on(table.userId)],
);

export const articleFavorites = sqliteTable(
  "article_favorites",
  {
    articleId: text("articleId", { length: 36 }).primaryKey().$type<ArticleIdType>(),
    userId: text("userId", { length: 36 }).notNull().$type<UserIdType>(),
    addedAt: timestamp("addedAt").notNull(),
  },
  (table) => [index("article_favorites_userId_idx").on(table.userId)],
);
