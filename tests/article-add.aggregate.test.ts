import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Article.add", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", async () => {
    await bg.CorrelationStorage.run(mocks.correlationId, async () => {
      const article = Articles.Aggregates.Article.add(
        mocks.articleId,
        mocks.articleUrl,
        undefined,
        mocks.articleTitle,
        mocks.articleDescription,
        mocks.articleReadingTime,
        Articles.VO.ArticleKindEnum.article,
        mocks.articleSourceWeb,
        mocks.userId,
        deps,
      );

      expect(article.url).toEqual(mocks.articleUrl.get());
      expect(article.pullEvents()).toEqual([mocks.GenericArticleAddedEvent]);
    });
  });

  test("happy path - without metadata", async () => {
    await bg.CorrelationStorage.run(mocks.correlationId, async () => {
      const article = Articles.Aggregates.Article.add(
        mocks.articleId,
        mocks.articleUrl,
        undefined,
        undefined,
        undefined,
        undefined,
        Articles.VO.ArticleKindEnum.article,
        mocks.articleSourceWeb,
        mocks.userId,
        deps,
      );

      expect(article.pullEvents()).toEqual([mocks.GenericArticleAddedWithoutMetadataEvent]);
    });
  });

  test("happy path - rss", async () => {
    await bg.CorrelationStorage.run(mocks.correlationId, async () => {
      const article = Articles.Aggregates.Article.add(
        mocks.articleId,
        mocks.articleUrl,
        mocks.articleCommentsUrl,
        mocks.articleTitle,
        mocks.articleDescription,
        mocks.articleReadingTime,
        Articles.VO.ArticleKindEnum.article,
        mocks.articleSourceRss,
        mocks.userId,
        deps,
      );

      expect(article.pullEvents()).toEqual([mocks.GenericArticleAddedFromRssEvent]);
    });
  });
});
