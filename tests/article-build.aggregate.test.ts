import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Article.build", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("ArticleExists", () => {
    expect(() => Articles.Aggregates.Article.build(mocks.articleId, [], deps)).toThrow(
      Articles.Invariants.ArticleExists.error,
    );
  });

  test("happy path - no pending events", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent],
      deps,
    );

    expect(article.pullEvents()).toEqual([]);
  });

  test("happy path - dismissed", () => {
    const article = Articles.Aggregates.Article.build(
      mocks.articleId,
      [mocks.GenericArticleAddedEvent, mocks.GenericArticleDismissedEvent],
      deps,
    );

    expect(article.pullEvents()).toEqual([]);
  });
});
