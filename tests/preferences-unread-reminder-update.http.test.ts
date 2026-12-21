import { describe, expect, spyOn, test } from "bun:test";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";

const url = "/api/preferences/unread-reminder/update";

describe(`POST ${url}`, async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);
  const server = createServer(di);

  test("happy path", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);
    using reader = spyOn(di.Adapters.Preferences.PreferenceReader, "get").mockResolvedValue(null);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await server.request(
      url,
      {
        method: "POST",
        headers: mocks.correlationIdHeaders,
        body: JSON.stringify({ unreadReminder: "off" }),
      },
      mocks.ip,
    );

    expect(reader).toHaveBeenCalledWith(mocks.userId, "unread_reminder");
    expect(eventStoreSave).toHaveBeenCalledWith([
      expect.objectContaining({
        name: "PREFERENCE_SET_EVENT",
        payload: { userId: mocks.userId, preference: "unread_reminder", value: "off" },
      }),
    ]);
  });
});
