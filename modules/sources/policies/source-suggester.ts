import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import type * as Auth from "+auth";
import type * as Sources from "+sources";
import { SOURCE_ADDED_EVENT } from "../events/SOURCE_ADDED_EVENT";
import { SourceSuggestionSlots } from "../services/source-suggestion-slots";
import { SourceUrlParts } from "../services/source-url-parts";

type AcceptedEvent = bg.System.Events.HourHasPassedEventType | Sources.Events.SourceAddedEventType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  UserDirectoryOHQ: Auth.OHQ.UserDirectoryOHQ;
  ListArticleHostCountsOHQ: Articles.OHQ.ListArticleHostCountsOHQ;
  ListSourceSuggestionFactsQuery: Sources.Queries.ListSourceSuggestionFacts;
  SourceSuggestions: Sources.Ports.SourceSuggestionsPort;
};

export class SourceSuggester {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      bg.System.Events.HOUR_HAS_PASSED_EVENT,
      deps.EventHandler.handle(this.onHourHasPassedEvent.bind(this)),
    );
    deps.EventBus.on(SOURCE_ADDED_EVENT, deps.EventHandler.handle(this.onSourceAddedEvent.bind(this)));
  }
  // Stryker restore all

  async onHourHasPassedEvent(_event: bg.System.Events.HourHasPassedEventType) {
    const userIds = await this.deps.UserDirectoryOHQ.listActiveUserIds();

    for (const userId of userIds) {
      const facts = await this.deps.ListSourceSuggestionFactsQuery.execute(userId);

      const slots = new SourceSuggestionSlots(facts);
      if (slots.isFull()) continue;

      const counts = await this.deps.ListArticleHostCountsOHQ.execute(userId);

      await this.deps.SourceSuggestions.suggest(userId, slots.fill(counts));
    }
  }

  async onSourceAddedEvent(event: Sources.Events.SourceAddedEventType) {
    const { userId, url } = event.payload;

    await this.deps.SourceSuggestions.accept(userId, SourceUrlParts.from(url).host, url);
  }
}
