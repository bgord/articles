import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import * as mocks from "./mocks";

describe("ArticleDeliverer", async () => {
  const di = await bootstrap();
  registerCommandHandlers(di);
  const policy = new Articles.Policies.ArticleDeliverer({ ...di.Adapters.System, ...di.Tools });

  test("onNewspaperSentEvent - ArticleIsUnread skipped", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Tools.EventStore, "find"))
      .mockResolvedValueOnce([mocks.GenericArticleAddedEvent, mocks.GenericArticleReadEvent])
      .mockResolvedValueOnce([mocks.GenericArticleAddedEvent]);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerInfo = spyOn(di.Adapters.System.Logger, "info");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onNewspaperSentEvent(mocks.GenericNewspaperSentEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledTimes(1);
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericAnotherArticleDeliveredEvent]);
    expect(loggerInfo).toHaveBeenCalledWith({
      message: "Article delivery skipped: article.is.unread",
      component: "articles",
      operation: "article_deliverer_on_newspaper_sent_event",
      correlationId: mocks.correlationId,
      metadata: { newspaperId: mocks.newspaperId, articleId: mocks.articleId },
    });
  });

  test("onNewspaperSentEvent - unexpected error does not stop the others", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Tools.EventStore, "find"))
      .mockRejectedValueOnce(new Error("database"))
      .mockResolvedValueOnce([mocks.GenericArticleAddedEvent]);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using loggerError = spyOn(di.Adapters.System.Logger, "error");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onNewspaperSentEvent(mocks.GenericNewspaperSentEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericAnotherArticleDeliveredEvent]);
    expect(loggerError).toHaveBeenCalledWith({
      message: "Article delivery failed",
      component: "articles",
      operation: "article_deliverer_on_newspaper_sent_event",
      error: new Error("database"),
      correlationId: mocks.correlationId,
      metadata: { newspaperId: mocks.newspaperId, articleId: mocks.articleId },
    });
  });

  test("onNewspaperSentEvent - one delivery per article", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.EventStore, "find")).mockResolvedValue([mocks.GenericArticleAddedEvent]);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onNewspaperSentEvent(mocks.GenericNewspaperSentEvent),
    );

    expect(eventStoreSave).toHaveBeenCalledTimes(2);
    expect(eventStoreSave).toHaveBeenNthCalledWith(1, [mocks.GenericArticleDeliveredEvent]);
    expect(eventStoreSave).toHaveBeenNthCalledWith(2, [mocks.GenericAnotherArticleDeliveredEvent]);
  });
});
