import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as ui from "@bgord/ui";
import { isRedirect } from "@tanstack/react-router";
import { Hono } from "hono";
import * as v from "valibot";
import { HTTP } from "+app";
import type * as infra from "+infra";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import { Articles } from "../web/api/articles.api";
import { api, type Rejection } from "../web/api/client";
import { Sources } from "../web/api/sources.api";
import * as mocks from "./mocks";

type SourceAddRejection = Rejection<Awaited<ReturnType<typeof api.sources.add.$post>>>;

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
    expect<string>(message).toEqual("source.url.invalid");
  });

  test("article archive - server side", async () => {
    using getSession = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using browser = spyOn(globalThis, "fetch");
    using spies = new DisposableStack();
    const list = spies
      .use(spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute"))
      .mockResolvedValue(mocks.articleArchiveResponse);
    spies
      .use(spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute"))
      .mockResolvedValue(mocks.articleInterests);
    spies
      .use(spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute"))
      .mockResolvedValue(mocks.articleClickbaits);
    ui.ApiClient.useServer((request) => server.fetch(request, mocks.ip));

    const page = new Request("http://localhost:3000/archive", { headers: { cookie: "session=abc" } });
    const archive = await Articles.listArchive(page, { favorite: true, cursor: mocks.articleArchiveCursor });

    expect<unknown>(archive).toEqual(mocks.articleArchiveInterestResponse);
    expect(list).toHaveBeenCalledWith(mocks.userId, {
      status: undefined,
      favorite: true,
      search: undefined,
      cursor: mocks.articleArchiveCursor,
      limit: tools.Int.positive(20),
    });
    expect(new Headers(getSession.mock.calls[0]?.[0]?.headers).get("cookie")).toEqual("session=abc");
    expect(browser).not.toHaveBeenCalled();
  });

  test("article archive - signed out", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(null);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);

    const redirection = await Articles.listArchive(null, {}).catch((error: unknown) => error);

    expect(isRedirect(redirection) && redirection.options.href).toEqual("/public/login.html");
  });

  test("article archive - failure", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies
      .use(spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute"))
      .mockRejectedValue(new Error("FAILURE"));

    await expect(Articles.listArchive(null, {})).rejects.toThrow("api.error.500");
    await expect(Articles.archivePage({})).rejects.toThrow("api.error.500");
  });

  test("source get - not found", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies.use(spyOn(di.Adapters.Sources.GetSourceQuery, "execute")).mockResolvedValue(null);

    expect(await Sources.get(null, { sourceId: mocks.sourceId })).toEqual(null);
    expect(await Sources.get(null, { sourceId: "invalid" })).toEqual(null);
  });

  test("source get - failure", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies.use(spyOn(di.Adapters.Sources.GetSourceQuery, "execute")).mockRejectedValue(new Error("FAILURE"));

    await expect(Sources.get(null, { sourceId: mocks.sourceId })).rejects.toThrow("api.error.500");
  });

  test("contract - params match the path", () => {
    const article = HTTP.TypedEndpointHonoAdapter.adapt(
      HTTP.endpoint({ params: { articleId: v.string() } }, async () => HTTP.acknowledge()),
    );
    const matching = new Hono<infra.Config>().get("/:articleId/read", article);
    const different = new Hono<infra.Config>().get("/:sourceId/read", article);
    const missing = new Hono<infra.Config>().get("/read", article);

    // The typecheck is the assertion
    const contracts = [
      matching satisfies HTTP.ApiContract<typeof matching>,
      // @ts-expect-error different param
      different satisfies HTTP.ApiContract<typeof different>,
      // @ts-expect-error missing param
      missing satisfies HTTP.ApiContract<typeof missing>,
    ];

    expect(contracts.length).toEqual(3);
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
      async () => {
        const response = await api.articles.archive.$query({ json: {} });
        // @ts-expect-error unknown entry field
        if (response.ok) (await response.json()).data.entries[0]?.unknown satisfies string;
      },
      // @ts-expect-error unknown status
      api.articles.archive.$query({ json: { status: "unread" } }),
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
      {
        "source.url.is.unique": "",
        "source.url.unresolvable": "",
        // @ts-expect-error undeclared rejection
        "source.url.uniqe": "",
      } satisfies Record<SourceAddRejection, string>,
      // @ts-expect-error missing rejection
      { "source.url.is.unique": "" } satisfies Record<SourceAddRejection, string>,
      // @ts-expect-error plain Response carries no type
      HTTP.endpoint({}, async () => Response.json({ id: "" })),
      // @ts-expect-error field outside of the contract
      HTTP.endpoint({}, async ({ body }) => HTTP.respond({ id: body.id })),
    ];

    expect(violations).toBeFunction();
  });
});
