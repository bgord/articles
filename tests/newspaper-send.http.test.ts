import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/newspapers/send";

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - article ids - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "POST", body: JSON.stringify({}) }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "payload.invalid.error");
  });

  test("validation - incorrect article id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ articleIds: ["abc"] }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("NewspaperArticleCount - empty", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.article.count");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperArticleCount - above max", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: mocks.newspaperArticleIdsAboveMax }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.article.count");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperArticlesAreDistinct", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.articleId] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.articles.are.distinct");
    expect(eventStoreSave).not.toHaveBeenCalled();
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
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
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
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.belongs.to.user");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleIsUnread - read", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnershipRead);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.is.unread");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleIsUnread - dismissed", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnershipDismissed);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.is.unread");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperArticleKindIsSupported", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnershipVideo);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.article.kind.is.supported");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperArticlesAreNotReserved", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnership);
    spies
      .use(spyOn(di.Adapters.Newspapers.GetReservedArticleCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(1));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.articles.are.not.reserved");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperDeliveryEmailIsSet", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnership);
    spies
      .use(spyOn(di.Adapters.Newspapers.GetReservedArticleCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies.use(spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get")).mockResolvedValue(null);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "newspaper.delivery.email.is.set");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.newspaperId);
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleOwnershipQuery, "execute"))
      .mockResolvedValue(mocks.articleOwnership);
    spies
      .use(spyOn(di.Adapters.Newspapers.GetReservedArticleCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));
    spies
      .use(spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get"))
      .mockResolvedValue(mocks.newspaperDeliveryEmail);

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ articleIds: [mocks.articleId, mocks.anotherArticleId] }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.newspaperId });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperScheduledEvent]);
    expect(enqueue).toHaveBeenCalledWith(mocks.GenericNewspaperSendJob);
    expect(eventStoreSave.mock.invocationCallOrder[0]).toBeLessThan(enqueue.mock.invocationCallOrder[0]!);
  });
});
