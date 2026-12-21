import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Assessments from "+assessments";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("ArticleClickbaitAssessmentScheduler", async () => {
  const di = await bootstrap();
  const policy = new Assessments.Policies.ArticleClickbaitAssessmentScheduler({
    ...di.Tools,
    ...di.Adapters.System,
  });

  test("onArticleAddedEvent", async () => {
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      policy.onArticleAddedEvent(mocks.GenericArticleAddedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.GenericArticleClickbaitAssessJob);
  });

  test("constructor - subscribes to events", () => {
    using on = spyOn(di.Tools.EventBus, "on");

    new Assessments.Policies.ArticleClickbaitAssessmentScheduler({
      ...di.Tools,
      ...di.Adapters.System,
    });

    expect(on).toHaveBeenCalledWith("ARTICLE_ADDED_EVENT", expect.any(Function));
  });
});
