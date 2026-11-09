import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Newspapers from "+newspapers";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("Newspaper.schedule", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("NewspaperArticleCount - empty", () => {
    expect(() => Newspapers.Aggregates.Newspaper.schedule(mocks.newspaperId, [], mocks.userId, deps)).toThrow(
      Newspapers.Invariants.NewspaperArticleCount.error,
    );
  });

  test("NewspaperArticleCount - above max", () => {
    expect(() =>
      Newspapers.Aggregates.Newspaper.schedule(
        mocks.newspaperId,
        mocks.newspaperArticleIdsAboveMax,
        mocks.userId,
        deps,
      ),
    ).toThrow(Newspapers.Invariants.NewspaperArticleCount.error);
  });

  test("NewspaperArticlesAreDistinct", () => {
    expect(() =>
      Newspapers.Aggregates.Newspaper.schedule(
        mocks.newspaperId,
        [mocks.articleId, mocks.articleId],
        mocks.userId,
        deps,
      ),
    ).toThrow(Newspapers.Invariants.NewspaperArticlesAreDistinct.error);
  });

  test("happy path", async () => {
    await bg.CorrelationStorage.run(mocks.correlationId, async () => {
      const newspaper = Newspapers.Aggregates.Newspaper.schedule(
        mocks.newspaperId,
        [mocks.articleId, mocks.anotherArticleId],
        mocks.userId,
        deps,
      );

      newspaper.send([mocks.articleId, mocks.anotherArticleId]);

      expect(newspaper.pullEvents()).toEqual([
        mocks.GenericNewspaperScheduledEvent,
        mocks.GenericNewspaperSentEvent,
      ]);
    });
  });
});
