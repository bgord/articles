import { describe, expect, spyOn, test } from "bun:test";
import * as Preferences from "+preferences";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/preferences/unread-reminder/update";

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "POST" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - empty payload", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(url, { method: "POST", body: JSON.stringify({}) }, mocks.ip);

    await testcases.assertErrorResponse(response, 400, Preferences.VO.UnreadReminderError.invalid);
  });

  test("validation - invalid value", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ unreadReminder: "maybe" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, Preferences.VO.UnreadReminderError.invalid);
  });

  test("UnreadReminderHasChanged", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Preferences.GetUnreadReminderQuery, "execute").mockResolvedValue(
        Preferences.VO.UnreadReminderOptions.on,
      ),
    );

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ unreadReminder: Preferences.VO.UnreadReminderOptions.on }) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Preferences.GetUnreadReminderQuery, "execute").mockResolvedValue(
        Preferences.VO.UnreadReminderOptions.on,
      ),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({ unreadReminder: Preferences.VO.UnreadReminderOptions.off }),
        headers: mocks.correlationIdHeaders,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericUnreadReminderSetOffEvent]);
  });
});
