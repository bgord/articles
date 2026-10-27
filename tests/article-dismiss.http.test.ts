import { describe, expect, spyOn, test } from "bun:test";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/articles/${mocks.articleId}/dismiss`;

describe("PATCH /api/articles/:articleId/dismiss", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "PATCH" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect article id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request("/api/articles/id/dismiss", { method: "PATCH" }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("ArticleExists", async () => {
    const events = [] as const;
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(events.length) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 404, "article.exists");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleBelongsToUser", async () => {
    const events = [mocks.GenericArticleAddedEvent];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.anotherAuth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(events.length) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.belongs.to.user");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleIsUnread - read", async () => {
    const events = [mocks.GenericArticleAddedEvent, mocks.GenericArticleReadEvent];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(events.length) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.is.unread");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("ArticleIsUnread - dismissed", async () => {
    const events = [mocks.GenericArticleAddedEvent, mocks.GenericArticleDismissedEvent];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(events.length) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "article.is.unread");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("revision missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "PATCH" }, mocks.ip);

    await testcases.assertErrorResponse(response, 428, "revision.missing");
  });

  test("revision mismatch", async () => {
    const events = [mocks.GenericArticleAddedEvent];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.revisionHeaders(99) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 412, "revision.mismatch");
  });

  test("happy path", async () => {
    const events = [mocks.GenericArticleAddedEvent];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.headers(events.length) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ revision: 2 });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleDismissedEvent]);
  });

  test("happy path - restored", async () => {
    const events = [
      mocks.GenericArticleAddedEvent,
      mocks.GenericArticleDismissedEvent,
      mocks.GenericArticleRestoredEvent,
    ];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await server.request(
      url,
      { method: "PATCH", headers: mocks.headers(events.length) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ revision: 4 });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleDismissedEvent]);
  });
});
