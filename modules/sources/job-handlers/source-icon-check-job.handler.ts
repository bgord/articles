import type * as Sources from "+sources";
import type { SourceIconResolver } from "../services/source-icon-resolver";

type Dependencies = {
  GetActiveSourceQuery: Sources.Queries.GetActiveSource;
  SourceIconResolver: SourceIconResolver;
  SourceIcons: Sources.Ports.SourceIconsPort;
};

export const SourceIconCheckJobHandler =
  (deps: Dependencies) =>
  async (job: Sources.Jobs.SourceIconCheckJobType): Promise<void> => {
    const source = await deps.GetActiveSourceQuery.execute(job.payload.sourceId);

    if (!source) return;

    const icon = await deps.SourceIconResolver.resolve(source.url);

    if (icon) await deps.SourceIcons.found(job.payload.sourceId, icon);
    else await deps.SourceIcons.missed(job.payload.sourceId);
  };
