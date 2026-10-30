import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/newspapers";

describe(`QUERY ${url}`, async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect cursor", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: "abc" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "newspaper.cursor.invalid");
  });

  test("validation - incorrect cursor createdAt", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: { createdAt: "abc", id: mocks.newspaperId } }) },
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

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listNewspapers = spies.use(
      spyOn(di.Adapters.Newspapers.ListNewspapersQuery, "execute").mockResolvedValue(
        mocks.newspaperListResponse,
      ),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual(mocks.newspaperListResponse);
    expect(listNewspapers).toHaveBeenCalledWith(mocks.userId, {
      cursor: undefined,
      limit: tools.Int.positive(10),
    });
  });

  test("happy path - cursor", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listNewspapers = spies.use(
      spyOn(di.Adapters.Newspapers.ListNewspapersQuery, "execute").mockResolvedValue(
        mocks.newspaperListResponse,
      ),
    );

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: mocks.newspaperCursor }) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(listNewspapers).toHaveBeenCalledWith(mocks.userId, {
      cursor: mocks.newspaperCursor,
      limit: tools.Int.positive(10),
    });
  });
});
