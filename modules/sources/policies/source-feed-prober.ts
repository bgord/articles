import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Sources from "+sources";
import type { SourceUrlResolver } from "../services/source-url-resolver";
import * as VO from "../value-objects";

type AcceptedEvent = Articles.Events.ArticleAddedEventType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  SourceFeedProbes: Sources.Ports.SourceFeedProbesPort;
  SourceUrlResolver: SourceUrlResolver;
};

export class SourceFeedProber {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleAddedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onArticleAddedEvent(event: Articles.Events.ArticleAddedEventType) {
    const { origin } = new URL(event.payload.url);
    const host = Articles.VO.ArticleUrl.fromValue(event.payload.url).host();

    if (await this.deps.SourceFeedProbes.exists(host)) return;

    try {
      const url = await this.deps.SourceUrlResolver.resolve(v.parse(VO.SourceUrl, origin));
      await this.deps.SourceFeedProbes.record(host, url);
    } catch {
      await this.deps.SourceFeedProbes.record(host, null);
    }
  }
}
