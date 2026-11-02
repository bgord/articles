import { describe, expect, spyOn, test } from "bun:test";
import * as Sources from "+sources";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SourceSuggester", async () => {
  const di = await bootstrap();
  const policy = new Sources.Policies.SourceSuggester({
    ...di.Tools,
    ...di.Adapters.Sources,
    UserDirectoryOHQ: di.Adapters.Auth.UserDirectoryOHQ,
    ListArticleHostCountsOHQ: di.Adapters.Articles.ListArticleHostCountsQuery,
  });

  test("onHourHasPassedEvent - full", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds"))
      .mockResolvedValue([mocks.userId]);
    spies
      .use(spyOn(di.Adapters.Sources.ListSourceSuggestionFactsQuery, "execute"))
      .mockResolvedValue(mocks.sourceSuggestionFactsFull);
    const counts = spies.use(spyOn(di.Adapters.Articles.ListArticleHostCountsQuery, "execute"));
    const suggest = spies.use(spyOn(di.Adapters.Sources.SourceSuggestions, "suggest")).mockResolvedValue();

    await policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent);

    expect(counts).not.toHaveBeenCalled();
    expect(suggest).not.toHaveBeenCalled();
  });

  test("onHourHasPassedEvent - happy path", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Auth.UserDirectoryOHQ, "listActiveUserIds"))
      .mockResolvedValue([mocks.userId]);
    spies
      .use(spyOn(di.Adapters.Sources.ListSourceSuggestionFactsQuery, "execute"))
      .mockResolvedValue(mocks.sourceSuggestionFacts);
    spies
      .use(spyOn(di.Adapters.Articles.ListArticleHostCountsQuery, "execute"))
      .mockResolvedValue(mocks.articleHostCounts);
    const suggest = spies.use(spyOn(di.Adapters.Sources.SourceSuggestions, "suggest")).mockResolvedValue();

    await policy.onHourHasPassedEvent(mocks.GenericHourHasPassedEvent);

    expect(suggest).toHaveBeenCalledWith(mocks.userId, [mocks.sourceSuggestion]);
  });

  test("onSourceAddedEvent - happy path", async () => {
    using accept = spyOn(di.Adapters.Sources.SourceSuggestions, "accept").mockResolvedValue();

    await policy.onSourceAddedEvent(mocks.GenericSourceAddedEvent);

    expect(accept).toHaveBeenCalledWith(mocks.userId, mocks.sourceSuggestionHost, mocks.sourceUrl);
  });

  test("onSourceAddedEvent - happy path - www", async () => {
    using accept = spyOn(di.Adapters.Sources.SourceSuggestions, "accept").mockResolvedValue();

    await policy.onSourceAddedEvent(mocks.GenericSourceAddedEventWithWww);

    expect(accept).toHaveBeenCalledWith(mocks.userId, mocks.sourceSuggestionHost, mocks.sourceUrlWithWww);
  });
});
