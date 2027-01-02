import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { HTTP } from "+app";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import { api } from "../web/api/client";
import * as mocks from "./mocks";

describe("api client", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  const serve = ((input: string, init: RequestInit) =>
    server.request(input, init, mocks.ip)) as unknown as typeof fetch;

  test("article read", async () => {
    const events = [mocks.GenericArticleAddedEvent];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const response = await api.articles[":articleId"].read.$patch({
      param: { articleId: mocks.articleId },
      header: mocks.headers(events.length),
    });
    if (!response.ok) throw new Error(String(response.status));

    const { revision } = await response.json();

    expect<number>(revision).toEqual(2);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericArticleReadEvent]);
  });

  test("source add", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.sourceId);
    spies
      .use(spyOn(di.Adapters.Sources.GetSourceUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const response = await api.sources.add.$post(
      { json: { url: mocks.sourceUrl } },
      { headers: mocks.correlationIdHeaders },
    );
    if (!response.ok) throw new Error(String(response.status));

    const { id } = await response.json();

    expect(id).toEqual(mocks.sourceId);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericSourceAddedEvent]);
  });

  test("source add - rejection", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);

    const response = await api.sources.add.$post({ json: { url: "invalid" } });
    if (response.ok) throw new Error("Expected a rejection");

    const { message } = await response.json();

    expect(response.status).toEqual(400);
    expect(message).toEqual("source.url.invalid");
  });

  // Never called, the typecheck is the assertion
  test("contract", () => {
    const violations = () => [
      // @ts-expect-error unknown path
      api.sources.create.$post({ json: { url: "" } }),
      // @ts-expect-error wrong verb
      api.sources.add.$get(),
      // @ts-expect-error missing body
      api.sources.add.$post(),
      // @ts-expect-error unknown body field
      api.sources.add.$post({ json: { uri: "" } }),
      // @ts-expect-error missing param
      api.articles[":articleId"].read.$patch({ header: { "if-match": "" } }),
      // @ts-expect-error missing revision
      api.articles[":articleId"].read.$patch({ param: { articleId: "" } }),
      async () => {
        const response = await api.sources.add.$post({ json: { url: "" } });
        // @ts-expect-error narrowing required, a rejection has no id
        (await response.json()).id satisfies string;
        // @ts-expect-error id is not a number
        if (response.ok) (await response.json()).id satisfies number;
      },
      // @ts-expect-error plain Response carries no type
      HTTP.endpoint({}, async () => Response.json({ id: "" })),
      // @ts-expect-error field outside of the contract
      HTTP.endpoint({}, async ({ body }) => HTTP.respond({ id: body.id })),
    ];

    expect(violations).toBeFunction();
  });
});
