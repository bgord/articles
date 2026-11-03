import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Article.restore", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("ArticleBelongsToUser", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleDismissedEvent],
      deps,
    );

    expect(() => article.restore(mocks.anotherUserId)).toThrow(
      Articles.Invariants.ArticleBelongsToUser.error,
    );
  });

  test("ArticleIsRestorable - unread", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );

    expect(() => article.restore(mocks.userId)).toThrow(Articles.Invariants.ArticleIsRestorable.error);
  });

  test("happy path", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleDismissedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => article.restore(mocks.userId));

    expect(article.pullEvents()).toEqual([mocks.GenericArticleRestoredEvent]);
  });

  test("happy path - read", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleReadEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => article.restore(mocks.userId));

    expect(article.pullEvents()).toEqual([mocks.GenericArticleRestoredEvent]);
  });

  test("happy path - delivered", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleDeliveredEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => article.restore(mocks.userId));

    expect(article.pullEvents()).toEqual([mocks.GenericArticleRestoredEvent]);
  });
});
