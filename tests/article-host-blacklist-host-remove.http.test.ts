import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/articles/host-blacklist/remove";

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - host - missing", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using loggerError = spyOn(di.Adapters.System.Logger, "error");

    const response = await server.request(url, { method: "POST", body: JSON.stringify({}) }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "article.host.type");
    expect(loggerError).toHaveBeenCalledWith(expect.objectContaining({ operation: "validation" }));
  });

  test("validation - host - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ host: "localhost" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.host.invalid");
  });

  test("ArticleHostBlacklistHostExists", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerError = spyOn(di.Adapters.System.Logger, "error");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Articles.GetArticleHostBlacklistHostCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ host: mocks.articleHostBlacklistHost }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 404, "article.host.blacklist.host.exists");
    expect(loggerError).toHaveBeenCalledWith(expect.objectContaining({ operation: "domain_error" }));
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    const count = spies
      .use(spyOn(di.Adapters.Articles.GetArticleHostBlacklistHostCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(1));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ host: mocks.articleHostBlacklistHost }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(count).toHaveBeenCalledWith(mocks.userId, mocks.articleHostBlacklistHost);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleHostBlacklistHostRemovedEvent]);
  });
});
