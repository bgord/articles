import * as bg from "@bgord/bun";
import * as Articles from "+articles";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  EventStore: bg.EventStorePort<Articles.Aggregates.ArticleEventType>;
};

export function createArticlesAdapters(deps: Dependencies) {
  return {
    ArticleRepository: new bg.EventSourcedRepositoryAdapter({ aggregate: Articles.Aggregates.Article }, deps),
  };
}
