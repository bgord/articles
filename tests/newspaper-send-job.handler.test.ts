import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Newspapers from "+newspapers";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("NewspaperSendJobHandler", async () => {
  const di = await bootstrap();

  const handler = Newspapers.JobHandlers.NewspaperSendJobHandler(
    { EMAIL_FROM: di.Env.EMAIL_FROM },
    {
      ...di.Adapters.System,
      ...di.Tools,
      ArticleContentReader: di.Adapters.Newspapers.ArticleContentReader,
      GetNewspaperArticlesQuery: di.Adapters.Newspapers.GetNewspaperArticlesQuery,
      NewspaperDeliveryEmailOHQ: di.Adapters.Preferences.NewspaperDeliveryEmailOHQ,
      repo: di.Adapters.Newspapers.NewspaperRepository,
    },
  );

  test("NewspaperExists", async () => {
    using _ = spyOn(di.Tools.EventStore, "find").mockResolvedValue([]);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await expect(() => handler(mocks.GenericNewspaperSendJob)).toThrow(
      Newspapers.Invariants.NewspaperExists.error,
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperIsScheduled - sent", async () => {
    using _ = spyOn(di.Tools.EventStore, "find").mockResolvedValue([
      mocks.GenericNewspaperScheduledEvent,
      mocks.GenericNewspaperSentEvent,
    ]);
    using read = spyOn(di.Adapters.Newspapers.ArticleContentReader, "read");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await handler(mocks.GenericNewspaperSendJob);

    expect(read).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperIsScheduled - failed", async () => {
    using _ = spyOn(di.Tools.EventStore, "find").mockResolvedValue([
      mocks.GenericNewspaperScheduledEvent,
      mocks.GenericNewspaperFailedEvent,
    ]);
    using read = spyOn(di.Adapters.Newspapers.ArticleContentReader, "read");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await handler(mocks.GenericNewspaperSendJob);

    expect(read).not.toHaveBeenCalled();
    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("NewspaperIsWithinReservationWindow", async () => {
    using _ = spyOn(di.Tools.EventStore, "find").mockResolvedValue([
      mocks.GenericNewspaperScheduledEventExpired,
    ]);
    using read = spyOn(di.Adapters.Newspapers.ArticleContentReader, "read");
    using send = spyOn(di.Adapters.System.Mailer, "send");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, async () => handler(mocks.GenericNewspaperSendJob));

    expect(read).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperFailedEventOutsideReservationWindow]);
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Newspaper send failed: newspaper.is.within.reservation.window",
        component: "newspapers",
        operation: "newspaper_send_job_handler",
        metadata: mocks.GenericNewspaperSendJob.payload,
      }),
    );
  });

  test("NewspaperDeliveryEmailIsSet", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue([mocks.GenericNewspaperScheduledEvent]);
    spies.use(
      spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute").mockResolvedValue(
        mocks.newspaperArticles,
      ),
    );
    spies.use(spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(null));
    using read = spyOn(di.Adapters.Newspapers.ArticleContentReader, "read");
    using send = spyOn(di.Adapters.System.Mailer, "send");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, async () => handler(mocks.GenericNewspaperSendJob));

    expect(read).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperFailedEventMissingDeliveryEmail]);
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Newspaper send failed: newspaper.delivery.email.is.set" }),
    );
  });

  test("NewspaperHasReadableArticles", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue([mocks.GenericNewspaperScheduledEvent]);
    spies.use(
      spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute").mockResolvedValue(
        mocks.newspaperArticles,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );
    spies.use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read").mockResolvedValue(null));
    using send = spyOn(di.Adapters.System.Mailer, "send");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, async () => handler(mocks.GenericNewspaperSendJob));

    expect(send).not.toHaveBeenCalled();
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperFailedEventNoReadableArticles]);
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Newspaper send failed: newspaper.has.readable.articles" }),
    );
  });

  test("mailer error", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue([mocks.GenericNewspaperScheduledEvent]);
    spies.use(
      spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute").mockResolvedValue(
        mocks.newspaperArticles,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Newspapers.ArticleContentReader, "read").mockResolvedValue(mocks.readableArticle),
    );
    spies.use(spyOn(di.Adapters.System.Mailer, "send").mockRejectedValue(new Error("smtp")));
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerError = spyOn(di.Adapters.System.Logger, "error");

    await bg.CorrelationStorage.run(mocks.correlationId, async () => handler(mocks.GenericNewspaperSendJob));

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperFailedEvent]);
    expect(loggerError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Newspaper send failed",
        component: "newspapers",
        operation: "newspaper_send_job_handler",
        metadata: mocks.GenericNewspaperSendJob.payload,
      }),
    );
  });

  test("event store error - after mail sent", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue([mocks.GenericNewspaperScheduledEvent]);
    spies.use(
      spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute").mockResolvedValue(
        mocks.newspaperArticles,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Newspapers.ArticleContentReader, "read").mockResolvedValue(mocks.readableArticle),
    );
    using send = spyOn(di.Adapters.System.Mailer, "send");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save").mockRejectedValue(new Error("db"));

    await expect(() =>
      bg.CorrelationStorage.run(mocks.correlationId, async () => handler(mocks.GenericNewspaperSendJob)),
    ).toThrow("db");

    expect(send).toHaveBeenCalledTimes(1);
    expect(eventStoreSave).toHaveBeenCalledTimes(1);
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue([mocks.GenericNewspaperScheduledEvent]);
    spies.use(
      spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute").mockResolvedValue(
        mocks.newspaperArticles,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );
    spies
      .use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read"))
      .mockResolvedValueOnce(mocks.readableArticle)
      .mockResolvedValueOnce(mocks.anotherReadableArticle);
    using send = spyOn(di.Adapters.System.Mailer, "send");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, async () => handler(mocks.GenericNewspaperSendJob));

    expect(send).toHaveBeenCalledWith(
      new bg.MailerTemplate(
        { from: di.Env.EMAIL_FROM, to: mocks.newspaperMailTo },
        mocks.newspaperMailMessage,
        [mocks.newspaperMailAttachment],
      ),
    );
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperSentEvent]);
    expect(eventStoreSave.mock.invocationCallOrder[0]).toBeGreaterThan(send.mock.invocationCallOrder[0]!);
  });

  test("happy path - unreadable article skipped", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue([mocks.GenericNewspaperScheduledEvent]);
    spies.use(
      spyOn(di.Adapters.Newspapers.GetNewspaperArticlesQuery, "execute").mockResolvedValue(
        mocks.newspaperArticles,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );
    spies
      .use(spyOn(di.Adapters.Newspapers.ArticleContentReader, "read"))
      .mockResolvedValueOnce(mocks.readableArticle)
      .mockResolvedValueOnce(null);
    using send = spyOn(di.Adapters.System.Mailer, "send");
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, async () => handler(mocks.GenericNewspaperSendJob));

    expect(send).toHaveBeenCalledTimes(1);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericNewspaperSentEventPartial]);
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Newspaper composed",
        component: "newspapers",
        operation: "newspaper_send_job_handler",
        metadata: {
          ...mocks.GenericNewspaperSendJob.payload,
          articleIds: [mocks.articleId],
          skippedArticleIds: [mocks.anotherArticleId],
        },
      }),
    );
  });
});
