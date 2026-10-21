import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Article.read", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("ArticleBelongsToUser", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );

    expect(() => article.read(mocks.anotherUserId)).toThrow(Articles.Invariants.ArticleBelongsToUser.error);
  });

  test("ArticleIsUnread - read", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleReadEvent],
      deps,
    );

    expect(() => article.read(mocks.userId)).toThrow(Articles.Invariants.ArticleIsUnread.error);
  });

  test("ArticleIsUnread - dismissed", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleDismissedEvent],
      deps,
    );

    expect(() => article.read(mocks.userId)).toThrow(Articles.Invariants.ArticleIsUnread.error);
  });

  test("happy path", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => article.read(mocks.userId));

    expect(article.pullEvents()).toEqual([mocks.GenericArticleReadEvent]);
  });

  test("happy path - restored", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleDismissedEvent, mocks.GenericArticleRestoredEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => article.read(mocks.userId));

    expect(article.pullEvents()).toEqual([mocks.GenericArticleReadEvent]);
  });
});
