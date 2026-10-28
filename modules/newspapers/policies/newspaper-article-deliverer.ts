import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import { NEWSPAPER_SENT_EVENT, type NewspaperSentEventType } from "../events/NEWSPAPER_SENT_EVENT";

type Dependencies = {
  EventBus: bg.EventBusPort<NewspaperSentEventType>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusPort<Articles.Commands.ArticleDeliverCommandType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
};

export class NewspaperArticleDeliverer {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(NEWSPAPER_SENT_EVENT, deps.EventHandler.handle(this.onNewspaperSentEvent.bind(this)));
  }
  // Stryker restore all

  async onNewspaperSentEvent(event: NewspaperSentEventType) {
    for (const articleId of event.payload.articleIds) {
      const command = bg.command(
        Articles.Commands.ArticleDeliverCommand,
        {
          payload: { articleId, requesterId: event.payload.userId },
        },
        this.deps,
      );

      await this.deps.CommandBus.emit(command);
    }
  }
}
