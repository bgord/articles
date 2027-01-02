import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as ui from "@bgord/ui";
import { isRedirect } from "@tanstack/react-router";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { ArticleOpenTargetOptions } from "../modules/articles/value-objects/article-open-target-options";
import { WeeklySummaryOptions } from "../modules/preferences/value-objects/weekly-summary-options";
import { createServer } from "../server";
import { api } from "../web/api";
import type { ApiCall } from "../web/api/api-client";
import { useApiCall } from "../web/hooks/use-api-call";
import { recordArticleOpen } from "../web/services/article-open";
import * as mocks from "./mocks";

const failure = (call: Promise<unknown>) => call.catch((error: unknown) => error);

describe("api", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  const serve = ((input: string, init: RequestInit) => {
    const headers = { ...mocks.correlationIdHeaders, ...(init.headers as Record<string, string>) };

    return server.request(input, { ...init, headers }, mocks.ip);
  }) as unknown as typeof fetch;

  test("post - body", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate")).mockReturnValue(mocks.sourceId);
    spies
      .use(spyOn(di.Adapters.Sources.GetSourceUrlForUserCountQuery, "execute"))
      .mockResolvedValue(tools.Int.nonNegative(0));

    const { id } = await api.post("/sources/add", { body: { url: mocks.sourceUrl } });

    expect(id).toEqual(mocks.sourceId);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericSourceAddedEvent]);
  });

  test("patch - params, revision and acknowledgement", async () => {
    const events = [mocks.GenericSourceAddedEvent];
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    const browser = spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue(events);

    const output = await api.patch("/sources/:sourceId/remove", {
      params: { sourceId: mocks.sourceId },
      revision: events.length,
    });

    expect(output).toEqual(null);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericSourceRemovedEvent]);
    expect(browser).toHaveBeenCalledWith(`/api/sources/${mocks.sourceId}/remove`, {
      method: "PATCH",
      credentials: "include",
      keepalive: false,
      headers: { "content-type": "application/json", "if-match": "W/1" },
    });
  });

  test("params are encoded", async () => {
    using browser = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}));

    await api.query("/sources/:sourceId", { params: { sourceId: "../a?b" } });

    expect(browser.mock.calls[0]?.[0]).toEqual("/api/sources/..%2Fa%3Fb");
  });

  test("server side", async () => {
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
    const archive = await api
      .from(page)
      .query("/articles/archive", { body: { favorite: true, cursor: mocks.articleArchiveCursor } });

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

  test("get - preference", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    spies.use(spyOn(di.Adapters.Preferences.PreferenceReader, "get")).mockResolvedValue(null);

    const { weeklySummary } = await api.get("/preferences/weekly-summary/get");
    const { newspaperDeliveryEmail } = await api.get("/preferences/newspaper-delivery-email/get");

    expect(weeklySummary).toEqual(WeeklySummaryOptions.on);
    expect(newspaperDeliveryEmail).toEqual(null);
  });

  test("article open - outlives the page and swallows a failure", async () => {
    using browser = spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 500 }));

    recordArticleOpen(mocks.articleId, ArticleOpenTargetOptions.comments);
    await Bun.sleep(0);

    expect(browser.mock.calls[0]?.[0]).toEqual(`/api/articles/${mocks.articleId}/open`);
    expect(browser.mock.calls[0]?.[1]).toMatchObject({ keepalive: true, body: '{"target":"comments"}' });
  });

  test("signed out", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(null);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);

    const redirection = await failure(api.get("/sources"));

    expect(isRedirect(redirection) && redirection.options.href).toEqual("/public/login.html");
  });

  test("rejection", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using spies = new DisposableStack();
    spies.use(spyOn(globalThis, "fetch")).mockImplementation(serve);
    const query = spies.use(spyOn(di.Adapters.Sources.GetSourceQuery, "execute"));
    const get = (sourceId: string) => failure(api.query("/sources/:sourceId", { params: { sourceId } }));

    expect(await get("invalid")).toMatchObject({ status: 400, code: "uuid.type" });

    query.mockResolvedValue(null);
    expect(await get(mocks.sourceId)).toMatchObject({ status: 404, code: "source.not.found" });

    query.mockRejectedValue(new Error("FAILURE"));
    expect(await get(mocks.sourceId)).toMatchObject({ status: 500 });
  });

  test("rejection - no body", async () => {
    using _ = spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 500 }));

    expect(await failure(api.get("/sources"))).toMatchObject({ status: 500, code: null });
  });

  // Never called, the typecheck is the assertion
  test("contract", () => {
    const add = () => api.post("/sources/add", { body: { url: "" } });
    const violations = () => [
      // @ts-expect-error unknown path
      api.post("/sources/create", { body: { url: "" } }),
      // @ts-expect-error wrong verb
      api.get("/sources/add"),
      // @ts-expect-error missing body
      api.post("/sources/add"),
      // @ts-expect-error unknown body field
      api.post("/sources/add", { body: { uri: "" } }),
      // @ts-expect-error body outside of the contract
      api.get("/sources", { body: {} }),
      // @ts-expect-error missing param
      api.patch("/sources/:sourceId/remove", { revision: 1 }),
      // @ts-expect-error missing revision
      api.patch("/sources/:sourceId/remove", { params: { sourceId: "" } }),
      // @ts-expect-error unknown status
      api.query("/articles/archive", { body: { status: "unread" } }),
      // @ts-expect-error missing preference
      api.post("/preferences/weekly-summary/update", { body: {} }),
      // @ts-expect-error unknown preference value
      api.post("/preferences/weekly-summary/update", { body: { weeklySummary: "maybe" } }),
      // @ts-expect-error a preference can be missing
      async () => (await api.get("/preferences/newspaper-delivery-email/get")).newspaperDeliveryEmail.length,
      // @ts-expect-error id is not a number
      async () => (await add()).id satisfies number,
      // @ts-expect-error unknown field
      async () => (await api.get("/sources")).data[0]?.unknown,
      async () => {
        const output = await api.patch("/sources/:sourceId/remove", {
          params: { sourceId: "" },
          revision: 1,
        });
        // @ts-expect-error an acknowledgement has no output
        return output.id;
      },
      add() satisfies ApiCall<unknown, "source.url.is.unique" | "source.url.unresolvable">,
      // @ts-expect-error missing rejection
      () => useApiCall({ perform: add, rejections: { "source.url.is.unique": "source.add.error" } }),
      () =>
        useApiCall({
          perform: add,
          rejections: {
            "source.url.is.unique": "source.add.error",
            "source.url.unresolvable": "source.add.error",
            // @ts-expect-error undeclared rejection
            "source.url.uniqe": "source.add.error",
          },
        }),
    ];

    expect(violations).toBeFunction();
  });
});
