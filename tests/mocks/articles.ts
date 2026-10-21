// cspell:disable
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import { userId } from "./auth";
import { commit, correlationId, expectAnyId, T0 } from "./shared";

export const articleId = v.parse(Articles.VO.ArticleId, "3b0f6a8e-2c71-4d5a-9e14-7f8a1c2d3e4b");

const articleStream = v.parse(bg.EventStream, `article_${articleId}`);

export const articleUrl = Articles.VO.ArticleUrl.fromString(
  "https://example.com/autumn-comfort-cat-photos",
  new Articles.Services.ArticleUrlNormalizerMarketingParamsStrategy(),
);

export const articleTitle = v.parse(Articles.VO.ArticleTitle, "Autumn comfort cat photos");

export const articleDescription = v.parse(
  Articles.VO.ArticleDescription,
  "Writing at the end of the world, from Iceland",
);

export const GenericArticleAddedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_ADDED_EVENT",
  payload: {
    articleId,
    url: articleUrl.get(),
    title: articleTitle,
    description: articleDescription,
    source: Articles.VO.ArticleSourceOptions.web,
    userId,
  },
} satisfies Articles.Events.ArticleAddedEventType;

export const GenericArticleAddedWithoutMetadataEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_ADDED_EVENT",
  payload: { articleId, url: articleUrl.get(), source: Articles.VO.ArticleSourceOptions.web, userId },
} satisfies Articles.Events.ArticleAddedEventType;

export const GenericArticleReadEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_READ_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleReadEventType;

export const GenericArticleDismissedEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_DISMISSED_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleDismissedEventType;

export const GenericArticleRestoredEvent = {
  id: expectAnyId,
  correlationId,
  createdAt: T0.ms,
  stream: articleStream,
  version: 1,
  commit,
  name: "ARTICLE_RESTORED_EVENT",
  payload: { articleId, requesterId: userId },
} satisfies Articles.Events.ArticleRestoredEventType;

export const articleListItem = {
  id: articleId,
  url: articleUrl.get(),
  title: articleTitle,
  description: articleDescription,
  source: Articles.VO.ArticleSourceOptions.web,
  revision: v.parse(tools.RevisionValue, 0),
  createdAt: T0.ms,
} satisfies Articles.Queries.ArticleListItem;
