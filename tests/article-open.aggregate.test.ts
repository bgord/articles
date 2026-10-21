import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Article.open", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("ArticleBelongsToUser", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );

    expect(() => article.open(Articles.VO.ArticleOpenTargetOptions.article, mocks.anotherUserId)).toThrow(
      Articles.Invariants.ArticleBelongsToUser.error,
    );
  });

  test("happy path", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      article.open(Articles.VO.ArticleOpenTargetOptions.article, mocks.userId),
    );

    expect(article.pullEvents()).toEqual([mocks.GenericArticleOpenedEvent]);
  });

  test("happy path - homepage", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      article.open(Articles.VO.ArticleOpenTargetOptions.homepage, mocks.userId),
    );

    expect(article.pullEvents()).toEqual([mocks.GenericArticleHomepageOpenedEvent]);
  });

  test("happy path - read", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleReadEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      article.open(Articles.VO.ArticleOpenTargetOptions.article, mocks.userId),
    );

    expect(article.pullEvents()).toEqual([mocks.GenericArticleOpenedEvent]);
  });

  test("happy path - revision unchanged", async () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );
    const revision = article.revision.value;

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      article.open(Articles.VO.ArticleOpenTargetOptions.article, mocks.userId),
    );

    expect(article.revision.value).toEqual(revision);
  });
});
