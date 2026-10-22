import type * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import { Source } from "../aggregates/source";
import { SourceUrlIsUnique } from "../invariants/source-url-is-unique";
import type { SourceUrlResolver } from "../services/source-url-resolver";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommitConfig: bg.StaticConfigPort<bg.CommitShaValueType>;
  repo: Sources.Ports.SourceRepositoryPort;
  SourceUrlResolver: SourceUrlResolver;
  GetSourceUrlForOwnerCountQuery: Sources.Queries.GetSourceUrlForOwnerCount;
};

export const handleSourceAddCommand =
  (deps: Dependencies) => async (command: Sources.Commands.SourceAddCommandType) => {
    const url = await deps.SourceUrlResolver.resolve(command.payload.url);

    const count = await deps.GetSourceUrlForOwnerCountQuery.execute(command.payload.userId, url);

    SourceUrlIsUnique.enforce({ count });

    const source = Source.add(command.payload.sourceId, url, command.payload.userId, deps);

    await deps.repo.save(source);
  };
