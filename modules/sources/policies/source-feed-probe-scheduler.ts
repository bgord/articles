import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Articles from "+articles";
import type * as Sources from "+sources";
import { SourceFeedProbeJobSchema } from "../jobs/SOURCE_FEED_PROBE_JOB";
import { SourceUrlParts } from "../services/source-url-parts";
import * as VO from "../value-objects";

type AcceptedEvent = Articles.Events.ArticleAddedEventType;
type AcceptedJob = Sources.Jobs.SourceFeedProbeJobType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
  JobDispatcher: bg.JobDispatcherPort<AcceptedJob>;
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  SourceFeedProbes: Sources.Ports.SourceFeedProbesPort;
};

export class SourceFeedProbeScheduler {
  // Stryker disable all
  constructor(private readonly deps: Dependencies) {
    deps.EventBus.on(
      Articles.Events.ARTICLE_ADDED_EVENT,
      deps.EventHandler.handle(this.onArticleAddedEvent.bind(this)),
    );
  }
  // Stryker restore all

  async onArticleAddedEvent(event: Articles.Events.ArticleAddedEventType) {
    const url = v.parse(VO.SourceUrl, new URL(event.payload.url).origin);

    if (await this.deps.SourceFeedProbes.exists(SourceUrlParts.from(url).host)) return;

    const job = bg.job(SourceFeedProbeJobSchema, { url }, this.deps);

    await this.deps.JobDispatcher.enqueue(job);
  }
}
