import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Notifications from "+notifications";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("NewspaperFailureNotifier", async () => {
  const di = await bootstrap();

  const NewspaperFailureEmailRenderer: Notifications.Services.NewspaperFailureEmailRenderer = {
    render: async () => v.parse(bg.MailerContentHtml, "<html></html>"),
  };

  const policy = new Notifications.Policies.NewspaperFailureNotifier(
    { EMAIL_FROM: di.Env.EMAIL_FROM, BETTER_AUTH_URL: di.Env.BETTER_AUTH_URL },
    {
      ...di.Adapters.System,
      ...di.Tools,
      UserContactOHQ: di.Adapters.Auth.UserContactOHQ,
      UserLanguageOHQ: di.Adapters.Preferences.UserLanguageOHQ,
      NewspaperFailureEmailRenderer,
    },
  );

  test("no contact", async () => {
    using _ = spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(undefined);
    using render = spyOn(NewspaperFailureEmailRenderer, "render");
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await policy.onNewspaperFailedEvent(mocks.GenericNewspaperFailedEvent);

    expect(render).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(mocks.emailContact));
    spies.use(spyOn(di.Adapters.Preferences.UserLanguageOHQ, "get").mockResolvedValue("en"));
    using render = spyOn(NewspaperFailureEmailRenderer, "render");
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onNewspaperFailedEvent(mocks.GenericNewspaperFailedEvent),
    );

    expect(render).toHaveBeenCalledWith({
      ...mocks.newspaperFailureNotificationContent,
      url: di.Env.BETTER_AUTH_URL,
    });
    expect(enqueue).toHaveBeenCalledWith({
      id: mocks.expectAnyId,
      correlationId: mocks.correlationId,
      createdAt: mocks.T0.ms,
      name: bg.System.Jobs.SEND_EMAIL_JOB,
      revision: mocks.revision.value,
      payload: {
        from: di.Env.EMAIL_FROM,
        to: mocks.email,
        subject: v.parse(bg.MailerSubject, "Newspaper not sent"),
        html: v.parse(bg.MailerContentHtml, "<html></html>"),
      },
    });
  });

  test("constructor - subscribes to events", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Notifications.Policies.NewspaperFailureNotifier(
      { EMAIL_FROM: di.Env.EMAIL_FROM, BETTER_AUTH_URL: di.Env.BETTER_AUTH_URL },
      {
        ...di.Adapters.System,
        ...di.Tools,
        UserContactOHQ: di.Adapters.Auth.UserContactOHQ,
        UserLanguageOHQ: di.Adapters.Preferences.UserLanguageOHQ,
        NewspaperFailureEmailRenderer,
      },
    );

    expect(on).toHaveBeenCalledWith("NEWSPAPER_FAILED_EVENT", expect.any(Function));
  });
});
