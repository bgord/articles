import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import { bootstrap } from "+infra/bootstrap";
import { registerSseHandlers } from "+infra/register-sse-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/sse";

describe(`GET ${url}`, async () => {
  const di = await bootstrap();
  registerSseHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using register = spyOn(di.Tools.SseRegistry, "register");
    const subject = await di.Tools.SseSubject.of(mocks.userId);

    const response = await server.request(url, { method: "GET" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(response.headers.get("Content-Type")).toEqual("text/event-stream");
    expect(register).toHaveBeenCalledWith(subject.hex.get(), expect.any(Function));
    await response.body?.cancel();
  });

  test("happy path - NEWSPAPER_SENT_EVENT", async () => {
    using emit = spyOn(di.Tools.SseRegistry, "emit");
    const subject = await di.Tools.SseSubject.of(mocks.userId);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      di.Tools.EventBus.emit(mocks.GenericNewspaperSentEvent),
    );

    expect(emit).toHaveBeenCalledWith(subject.hex.get(), mocks.GenericNewspaperSentEvent);
  });

  test("happy path - NEWSPAPER_FAILED_EVENT", async () => {
    using emit = spyOn(di.Tools.SseRegistry, "emit");
    const subject = await di.Tools.SseSubject.of(mocks.userId);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      di.Tools.EventBus.emit(mocks.GenericNewspaperFailedEvent),
    );

    expect(emit).toHaveBeenCalledWith(subject.hex.get(), mocks.GenericNewspaperFailedEvent);
  });
});
