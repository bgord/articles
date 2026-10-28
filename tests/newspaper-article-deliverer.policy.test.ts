import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Newspapers from "+newspapers";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import * as mocks from "./mocks";

describe("NewspaperArticleDeliverer", async () => {
  const di = await bootstrap();
  registerCommandHandlers(di);
  const policy = new Newspapers.Policies.NewspaperArticleDeliverer({ ...di.Adapters.System, ...di.Tools });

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
