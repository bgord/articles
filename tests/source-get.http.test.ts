import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/sources/${mocks.sourceId}`;

describe("QUERY /api/sources/:sourceId", async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect source id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request("/api/sources/id", { method: "QUERY" }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("validation - incorrect cursor", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: "abc" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "source.article.cursor.invalid");
  });

  test("validation - incorrect cursor createdAt", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: { createdAt: "abc", id: mocks.articleId } }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "timestamp.type");
  });

  test("validation - incorrect cursor id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: { createdAt: mocks.T0.ms, id: "abc" } }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("not found", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Adapters.Sources.GetSourceQuery, "execute").mockResolvedValue(null));

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    expect(response.status).toEqual(404);
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const query = spies.use(
      spyOn(di.Adapters.Sources.GetSourceQuery, "execute").mockResolvedValue(mocks.sourceGetResponse),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual(mocks.sourceGetResponse);
    expect(query).toHaveBeenCalledWith(mocks.userId, mocks.sourceId, {
      cursor: undefined,
      limit: tools.Int.positive(20),
    });
  });

  test("happy path - cursor", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const query = spies.use(
      spyOn(di.Adapters.Sources.GetSourceQuery, "execute").mockResolvedValue(mocks.sourceGetResponse),
    );

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: mocks.sourceArticleCursor }) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual(mocks.sourceGetResponse);
    expect(query).toHaveBeenCalledWith(mocks.userId, mocks.sourceId, {
      cursor: mocks.sourceArticleCursor,
      limit: tools.Int.positive(20),
    });
  });
});
