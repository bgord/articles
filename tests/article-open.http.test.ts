import { describe, expect, spyOn, test } from "bun:test";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/articles/${mocks.articleId}/open`;

describe("POST /api/articles/:articleId/open", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect article id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      "/api/articles/id/open",
      { method: "POST", body: JSON.stringify({ target: Articles.VO.ArticleOpenTargetOptions.article }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("validation - target - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ target: "other" }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.open.target.invalid");
  });

  test("ArticleOwnershipExists", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute")).mockResolvedValue(null);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ target: Articles.VO.ArticleOpenTargetOptions.article }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 404, "article.exists");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleBelongsToUser", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnership);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ target: Articles.VO.ArticleOpenTargetOptions.article }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.belongs.to.user");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnership);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ target: Articles.VO.ArticleOpenTargetOptions.article }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleOpenedEvent]);
  });

  test("happy path - homepage", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnership);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ target: Articles.VO.ArticleOpenTargetOptions.homepage }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleHomepageOpenedEvent]);
  });

  test("happy path - comments", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnership);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ target: Articles.VO.ArticleOpenTargetOptions.comments }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleCommentsOpenedEvent]);
  });
});
