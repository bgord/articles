// cSpell:ignore nosniff
import { describe, expect, spyOn, test } from "bun:test";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = `/api/sources/${mocks.sourceId}/icon`;

describe("GET /api/sources/:sourceId/icon", async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect source id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request("/api/sources/id/icon", { method: "GET" }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("no icon", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession")).mockResolvedValue(mocks.auth);
    spies.use(spyOn(di.Adapters.Sources.GetSourceIconQuery, "execute")).mockResolvedValue(null);

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    expect(response.status).toEqual(404);
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession")).mockResolvedValue(mocks.auth);
    const execute = spies
      .use(spyOn(di.Adapters.Sources.GetSourceIconQuery, "execute"))
      .mockResolvedValue(mocks.storedSourceIcon);

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(execute).toHaveBeenCalledWith(mocks.userId, mocks.sourceId);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(mocks.sourceIconPngBytes);
    expect(response.headers.get("Content-Type")).toEqual("image/png");
    expect(response.headers.get("Cache-Control")).toEqual("private, max-age=86400");
    expect(response.headers.get("Content-Security-Policy")).toEqual("sandbox");
    expect(response.headers.get("X-Content-Type-Options")).toEqual("nosniff");
  });
});
