import type * as Sources from "+sources";
import type { SourceUrlResolver } from "../services/source-url-resolver";
import { SourceUrl } from "../value-objects/source-url";

type Dependencies = {
  SourceFeedProbes: Sources.Ports.SourceFeedProbesPort;
  SourceUrlResolver: SourceUrlResolver;
};

export const SourceFeedProbeJobHandler =
  (deps: Dependencies) =>
  async (job: Sources.Jobs.SourceFeedProbeJobType): Promise<void> => {
    const host = SourceUrl.fromValue(job.payload.url).host();

    if (await deps.SourceFeedProbes.exists(host)) return;

    try {
      const url = await deps.SourceUrlResolver.resolve(job.payload.url);
      await deps.SourceFeedProbes.record(host, url);
    } catch {
      await deps.SourceFeedProbes.record(host, null);
    }
  };
