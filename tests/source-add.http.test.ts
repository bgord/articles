import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/sources/add";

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

    await testcases.assertErrorResponse(response, 400, "source.url.type");
  });

  test("validation - url - invalid", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ url: "example" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "source.url.invalid");
  });

  test("validation - url - protocol", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ url: "file:///etc/hosts" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "source.url.invalid");
  });

  test("validation - url - unresolvable", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.FeedReader, "read"))
      .mockRejectedValue(new Error("source.feed.unreadable"));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.sourceUrl }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "source.url.unresolvable");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("SourceUrlIsUnique", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Sources.GetSourceUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(1));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.sourceUrl }),
      },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 403, "source.url.is.unique");
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.sourceId);
    spies
      .use(spyOn(di.Adapters.Sources.GetSourceUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.sourceUrl }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.sourceId });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericSourceAddedEvent]);
  });

  test("happy path - resolved", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.sourceId);
    spies
      .use(spyOn(di.Adapters.Sources.FeedLinkDiscoverer, "discover"))
      .mockResolvedValue(mocks.sourcePageDiscoveredLinks);
    spies.use(spyOn(di.Adapters.Sources.FeedReader, "read")).mockImplementation(async (url) => {
      if (url !== mocks.sourceUrl) throw new Error("source.feed.unreadable");
      return { items: [] };
    });
    const count = spies
      .use(spyOn(di.Adapters.Sources.GetSourceUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ url: mocks.sourcePageUrl }),
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ id: mocks.sourceId });
    expect(count).toHaveBeenCalledWith(mocks.userId, mocks.sourceUrl);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericSourceAddedEvent]);
  });
});
