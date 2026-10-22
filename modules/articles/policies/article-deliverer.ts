import * as bg from "@bgord/bun";
import * as NewspapersEvents from "+newspapers/events";
import { ArticleDeliverCommand, type ArticleDeliverCommandType } from "../commands/ARTICLE_DELIVER_COMMAND";
import { ArticleIsUnread } from "../invariants/article-is-unread";

type Dependencies = {
  EventBus: bg.EventBusPort<NewspapersEvents.NewspaperSentEventType>;
  EventHandler: bg.EventHandlerStrategy;
  CommandBus: bg.CommandBusPort<ArticleDeliverCommandType>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  Logger: bg.LoggerPort;
};

export class ArticleDeliverer {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      NewspapersEvents.NEWSPAPER_SENT_EVENT,
      deps.EventHandler.handle(this.onNewspaperSentEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onNewspaperSentEvent(event: NewspapersEvents.NewspaperSentEventType) {
    for (const articleId of event.payload.articleIds) {
      const command = bg.command(
        ArticleDeliverCommand,
        {
          payload: { articleId, newspaperId: event.payload.newspaperId, requesterId: event.payload.userId },
        },
        this.deps,
      );

      try {
        await this.deps.CommandBus.emit(command);
      } catch (error) {
        if (error instanceof Error && error.message === ArticleIsUnread.message) {
          this.deps.Logger.info({
            message: `Article delivery skipped: ${error.message}`,
            component: "articles",
            operation: "article_deliverer_on_newspaper_sent_event",
            correlationId: event.correlationId,
            metadata: { newspaperId: event.payload.newspaperId, articleId },
          });
          continue;
        }

        this.deps.Logger.error({
          message: "Article delivery failed",
          component: "articles",
          operation: "article_deliverer_on_newspaper_sent_event",
          error,
          correlationId: event.correlationId,
          metadata: { newspaperId: event.payload.newspaperId, articleId },
        });
      }
    }
  }
}
