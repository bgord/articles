import { describe, expect, spyOn, test } from "bun:test";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/preferences/newspaper-delivery-email/update";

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

    await testcases.assertErrorResponse(response, 400, "newspaper.delivery.email.type");
  });

  test("validation - invalid value", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ newspaperDeliveryEmail: "reader" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "newspaper.delivery.email.invalid");
  });

  test("NewspaperDeliveryEmailHasChanged", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Preferences.GetNewspaperDeliveryEmailQuery, "execute").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(
      url,
      { method: "POST", body: JSON.stringify({ newspaperDeliveryEmail: mocks.newspaperDeliveryEmail }) },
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
      spyOn(di.Adapters.Preferences.GetNewspaperDeliveryEmailQuery, "execute").mockResolvedValue(null),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({ newspaperDeliveryEmail: mocks.newspaperDeliveryEmail }),
        headers: mocks.correlationIdHeaders,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperDeliveryEmailSetEvent]);
  });

  test("happy path - changed", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Preferences.GetNewspaperDeliveryEmailQuery, "execute").mockResolvedValue(
        mocks.anotherNewspaperDeliveryEmail,
      ),
    );

    const response = await server.request(
      url,
      {
        method: "POST",
        body: JSON.stringify({ newspaperDeliveryEmail: mocks.newspaperDeliveryEmail }),
        headers: mocks.correlationIdHeaders,
      },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperDeliveryEmailSetEvent]);
  });
});
