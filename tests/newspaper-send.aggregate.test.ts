import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Newspapers from "+newspapers";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Newspaper.send", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("NewspaperIsScheduled - sent", () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent, mocks.GenericNewspaperSentEvent],
      deps,
    );

    expect(() => newspaper.send([mocks.articleId])).toThrow(Newspapers.Invariants.NewspaperIsScheduled.error);
  });

  test("NewspaperIsScheduled - failed", () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent, mocks.GenericNewspaperFailedEvent],
      deps,
    );

    expect(() => newspaper.send([mocks.articleId])).toThrow(Newspapers.Invariants.NewspaperIsScheduled.error);
  });

  test("happy path", async () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      newspaper.send([mocks.articleId, mocks.anotherArticleId]),
    );

    expect(newspaper.pullEvents()).toEqual([mocks.GenericNewspaperSentEvent]);
  });

  test("happy path - partial", async () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () => newspaper.send([mocks.articleId]));

    expect(newspaper.pullEvents()).toEqual([mocks.GenericNewspaperSentEventPartial]);
  });
});
