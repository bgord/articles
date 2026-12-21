import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Notifications from "+notifications";
import * as Preferences from "+preferences";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("UnreadReminderComposeJobHandler", async () => {
  const di = await bootstrap();

  const UnreadReminderEmailRenderer: Notifications.Services.UnreadReminderEmailRenderer = {
    render: async () => v.parse(bg.MailerContentHtml, "<html></html>"),
  };

  const handler = Notifications.JobHandlers.UnreadReminderComposeJobHandler(
    { EMAIL_FROM: di.Env.EMAIL_FROM, BETTER_AUTH_URL: di.Env.BETTER_AUTH_URL },
    {
      ...di.Adapters.System,
      ...di.Tools,
      JobDispatcher: di.Tools.JobDispatcher,
      UnreadReminderOHQ: di.Adapters.Preferences.UnreadReminderOHQ,
      UserContactOHQ: di.Adapters.Auth.UserContactOHQ,
      UserLanguageOHQ: di.Adapters.Preferences.UserLanguageOHQ,
      GetUnreadArticleCountOHQ: di.Adapters.Articles.GetUnreadArticleCountQuery,
      UnreadReminderEmailRenderer,
    },
  );

  test("preference off", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.UnreadReminderOHQ, "get").mockResolvedValue(
        Preferences.VO.UnreadReminderOptions.off,
      ),
    );
    using contact = spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary");
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await handler(mocks.GenericUnreadReminderComposeJob);

    expect(contact).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("no contact", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.UnreadReminderOHQ, "get").mockResolvedValue(
        Preferences.VO.UnreadReminderOptions.on,
      ),
    );
    spies.use(spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(undefined));
    using count = spyOn(di.Adapters.Articles.GetUnreadArticleCountQuery, "execute");
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await handler(mocks.GenericUnreadReminderComposeJob);

    expect(count).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("below threshold", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.UnreadReminderOHQ, "get").mockResolvedValue(
        Preferences.VO.UnreadReminderOptions.on,
      ),
    );
    spies.use(spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(mocks.emailContact));
    spies.use(
      spyOn(di.Adapters.Articles.GetUnreadArticleCountQuery, "execute").mockResolvedValue(
        mocks.unreadArticleCountBelowThreshold,
      ),
    );
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await handler(mocks.GenericUnreadReminderComposeJob);

    expect(enqueue).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("happy path - above threshold", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.UnreadReminderOHQ, "get").mockResolvedValue(
        Preferences.VO.UnreadReminderOptions.on,
      ),
    );
    spies.use(spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(mocks.emailContact));
    spies.use(spyOn(di.Adapters.Preferences.UserLanguageOHQ, "get").mockResolvedValue("en"));
    spies.use(
      spyOn(di.Adapters.Articles.GetUnreadArticleCountQuery, "execute").mockResolvedValue(
        mocks.unreadArticleCountAboveThreshold,
      ),
    );
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      handler(mocks.GenericUnreadReminderComposeJob),
    );

    expect(enqueue).toHaveBeenCalledTimes(1);
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.UnreadReminderOHQ, "get").mockResolvedValue(
        Preferences.VO.UnreadReminderOptions.on,
      ),
    );
    spies.use(spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(mocks.emailContact));
    spies.use(spyOn(di.Adapters.Preferences.UserLanguageOHQ, "get").mockResolvedValue("en"));
    spies.use(
      spyOn(di.Adapters.Articles.GetUnreadArticleCountQuery, "execute").mockResolvedValue(
        mocks.unreadArticleCount,
      ),
    );
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using render = spyOn(UnreadReminderEmailRenderer, "render");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      handler(mocks.GenericUnreadReminderComposeJob),
    );

    expect(enqueue).toHaveBeenCalledWith({
      id: mocks.expectAnyId,
      correlationId: mocks.correlationId,
      createdAt: mocks.T0.ms,
      name: bg.System.Jobs.SEND_EMAIL_JOB,
      revision: mocks.revision.value,
      payload: {
        from: di.Env.EMAIL_FROM,
        to: mocks.email,
        subject: v.parse(bg.MailerSubject, "10 unread articles in Articles"),
        html: v.parse(bg.MailerContentHtml, "<html></html>"),
      },
    });
    expect(render).toHaveBeenCalledWith({
      ...mocks.unreadReminderNotificationContent,
      url: di.Env.BETTER_AUTH_URL,
    });
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericUnreadReminderSentEvent]);
    expect(eventStoreSave.mock.invocationCallOrder[0]).toBeLessThan(enqueue.mock.invocationCallOrder[0]!);
  });
});
