import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/articles/add";

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - url - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "POST", body: JSON.stringify({}) }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "article.url.type");
  });

  test("validation - url - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ url: "example" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.url.invalid");
  });

  test("ArticleUrlIsUniqueAmongUnread", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(1));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.url.is.unique.among.unread");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleHostNotBlacklisted", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistMatchingResponse);
    const scrape = spies.use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape"));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.host.not.blacklisted");
    expect(scrape).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("validation - scraper - not found", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistResponse);
    spies
      .use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape"))
      .mockRejectedValue(new Error("article.not.found"));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.not.found");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("validation - scraper - not html", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistResponse);
    spies
      .use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape"))
      .mockRejectedValue(new Error("article.not.html"));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.not.html");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleTitleNotBlacklisted", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistResponse);
    spies
      .use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape"))
      .mockResolvedValue({
        title: mocks.articleTitle,
        description: mocks.articleDescription,
        kind: Articles.VO.ArticleKindEnum.article,
      });
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleTitleBlacklistMatchingResponse);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.title.not.blacklisted");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistResponse);
    spies.use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape")).mockResolvedValue({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      readingTime: mocks.articleReadingTime,
      kind: Articles.VO.ArticleKindEnum.article,
    });
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleTitleBlacklistResponse);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.articleId });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedEvent]);
  });

  test("happy path - without metadata", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistResponse);
    spies
      .use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape"))
      .mockResolvedValue({ kind: Articles.VO.ArticleKindEnum.article });
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleTitleBlacklistMatchingResponse);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.articleId });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedWithoutMetadataEvent]);
  });

  test("happy path - video", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistResponse);
    spies.use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape")).mockResolvedValue({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      readingTime: mocks.articleReadingTime,
      kind: Articles.VO.ArticleKindEnum.video,
    });
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleTitleBlacklistResponse);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrl.get() }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.articleId });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedVideoEvent]);
  });

  test("happy path - marketing params removed", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.articleId);
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleHostBlacklistResponse);
    spies.use(spyOn(di.Adapters.Articles.MetatagsScraper, "scrape")).mockResolvedValue({
      title: mocks.articleTitle,
      description: mocks.articleDescription,
      readingTime: mocks.articleReadingTime,
      kind: Articles.VO.ArticleKindEnum.article,
    });
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleTitleBlacklistQuery, "execute"))
      .mockResolvedValue(mocks.articleTitleBlacklistResponse);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.articleUrlWithMarketingParams }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.articleId });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleAddedEvent]);
  });
});
