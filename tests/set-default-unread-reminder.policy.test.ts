import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Preferences from "+preferences";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("SetDefaultUnreadReminder", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const policy = new Preferences.Policies.SetDefaultUnreadReminder({ ...di.Adapters.System, ...di.Tools });

  test("onAccountCreatedEvent - no unread reminder set", async () => {
    using _ = spyOn(di.Adapters.Preferences.GetUnreadReminderQuery, "execute").mockResolvedValue(
      Preferences.VO.UnreadReminderOptions.off,
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onAccountCreatedEvent(mocks.GenericAccountCreatedEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericUnreadReminderSetOnEvent]);
  });

  test("onAccountCreatedEvent - does not duplicate events", async () => {
    using _ = spyOn(di.Adapters.Preferences.GetUnreadReminderQuery, "execute").mockResolvedValue(
      Preferences.VO.UnreadReminderOptions.on,
    );
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, async () => {
      await policy.onAccountCreatedEvent(mocks.GenericAccountCreatedEvent);
    });

    expect(eventStoreSave).not.toHaveBeenCalled();
  });
});
