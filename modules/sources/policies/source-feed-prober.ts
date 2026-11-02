import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Sources from "+sources";
import { SourceUrlParts } from "../services/source-url-parts";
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
    const origin = v.parse(VO.SourceUrl, new URL(event.payload.url).origin);
    const { host } = SourceUrlParts.from(origin);

    if (await this.deps.SourceFeedProbes.exists(host)) return;

    try {
      const url = await this.deps.SourceUrlResolver.resolve(origin);
      await this.deps.SourceFeedProbes.record(host, url);
    } catch {
      await this.deps.SourceFeedProbes.record(host, null);
    }
  }
}
