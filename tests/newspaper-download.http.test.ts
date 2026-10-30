import { describe, expect, spyOn, test } from "bun:test";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/newspapers/file";

describe(`GET ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - article ids - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "payload.invalid.error");
  });

  test("validation - incorrect article id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(`${url}?articleIds=abc`, { method: "GET" }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("NewspaperArticleCount - above max", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `${url}?${mocks.newspaperArticleIdsAboveMax.map((articleId) => `articleIds=${articleId}`).join("&")}`,
      { method: "GET" },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.article.count");
  });

  test("NewspaperArticlesAreDistinct", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      `${url}?articleIds=${mocks.articleId}&articleIds=${mocks.articleId}`,
      { method: "GET" },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.articles.are.distinct");
  });

  test("ArticleFactsExist", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Articles.GetArticleFactsQuery, "execute")).mockResolvedValue(null);

    const response = await server.request(
      `${url}?articleIds=${mocks.articleId}&articleIds=${mocks.anotherArticleId}`,
      { method: "GET" },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 404, "article.exists");
  });

  test("ArticleBelongsToUser", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth);
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleFactsQuery, "execute"))
      .mockResolvedValue(mocks.articleFacts);

    const response = await server.request(
      `${url}?articleIds=${mocks.articleId}&articleIds=${mocks.anotherArticleId}`,
      { method: "GET" },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.belongs.to.user");
  });

  test("NewspaperArticleKindIsSupported", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleFactsQuery, "execute"))
      .mockResolvedValue(mocks.articleFactsVideo);

    const response = await server.request(
      `${url}?articleIds=${mocks.articleId}&articleIds=${mocks.anotherArticleId}`,
      { method: "GET" },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.article.kind.is.supported");
  });

  test("NewspaperHasReadableArticles", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleFactsQuery, "execute"))
      .mockResolvedValue(mocks.articleFacts);
    spies
      .use(spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute"))
      .mockResolvedValue(mocks.newspaperToSend.articles);
    spies.use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read")).mockResolvedValue(null);

    const response = await server.request(
      `${url}?articleIds=${mocks.articleId}&articleIds=${mocks.anotherArticleId}`,
      { method: "GET" },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "newspaper.has.readable.articles");
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleFactsQuery, "execute"))
      .mockResolvedValue(mocks.articleFacts);
    spies
      .use(spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute"))
      .mockResolvedValue(mocks.newspaperToSend.articles);
    spies
      .use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read"))
      .mockResolvedValueOnce(mocks.readableArticle)
      .mockResolvedValueOnce(mocks.anotherReadableArticle);

    const response = await server.request(
      `${url}?articleIds=${mocks.articleId}&articleIds=${mocks.anotherArticleId}`,
      { method: "GET" },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(response.headers.get("Content-Type")).toEqual("text/html");
    expect(response.headers.get("Content-Disposition")).toEqual(
      `attachment; filename="${mocks.newspaperFileFilename}"`,
    );
    expect(await response.text()).toEqual(mocks.newspaperFileHtml);
  });

  test("happy path - unreadable article skipped", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleFactsQuery, "execute"))
      .mockResolvedValue(mocks.articleFacts);
    spies
      .use(spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute"))
      .mockResolvedValue(mocks.newspaperToSend.articles);
    spies
      .use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read"))
      .mockResolvedValueOnce(mocks.readableArticle)
      .mockResolvedValueOnce(null);

    const response = await server.request(
      `${url}?articleIds=${mocks.articleId}&articleIds=${mocks.anotherArticleId}`,
      { method: "GET" },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.text()).toEqual(mocks.newspaperFileHtmlPartial);
  });
});
