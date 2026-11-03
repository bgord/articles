import { describe, expect, test } from "bun:test";
import * as Newspapers from "+newspapers";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Newspaper.build", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("NewspaperExists", () => {
    expect(() => Newspapers.Aggregates.Newspaper.build(mocks.newspaperId, [], deps)).toThrow(
      Newspapers.Invariants.NewspaperExists.error,
    );
  });

  test("happy path - no pending events", () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent],
      deps,
    );

    expect(newspaper.createdAt).toEqual(mocks.T0);
    expect(newspaper.articleIds).toEqual([mocks.articleId, mocks.anotherArticleId]);
    expect(newspaper.pullEvents()).toEqual([]);
  });

  test("happy path - sent", () => {
    const newspaper = Newspapers.Aggregates.Newspaper.build(
      mocks.newspaperId,
      [mocks.GenericNewspaperScheduledEvent, mocks.GenericNewspaperSentEvent],
      deps,
    );

    expect(newspaper.pullEvents()).toEqual([]);
  });
});
