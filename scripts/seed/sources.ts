import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Sources from "+sources";
import type { BootstrapType } from "+infra/bootstrap";

export async function addSource(
  di: BootstrapType,
  userId: Auth.VO.UserIdType,
  source: { id: string; url: string },
) {
  const deps = { ...di.Adapters.System, ...di.Tools };

  const command = bg.command(
    Sources.Commands.SourceAddCommand,
    {
      payload: {
        sourceId: v.parse(Sources.VO.SourceId, source.id),
        url: v.parse(Sources.VO.SourceUrlValue, source.url),
        userId,
      },
    },
    deps,
  );

  await di.Tools.CommandBus.emit(command);
}

export async function addSourceTitle(di: BootstrapType, sourceId: string, title: string) {
  await di.Adapters.Sources.SourceFeedTitles.record(
    v.parse(Sources.VO.SourceId, sourceId),
    v.parse(Sources.VO.SourceTitle, title),
  );
}

export async function addSourceCrawlFailure(di: BootstrapType, sourceId: string, error: string) {
  await di.Adapters.Sources.SourceCrawlFailures.record(
    v.parse(Sources.VO.SourceId, sourceId),
    error,
    bg.CorrelationStorage.get(),
  );
}

export async function addSourceIcon(di: BootstrapType, sourceId: string, bytes: Uint8Array) {
  const icon = Sources.VO.SourceIcon.parse({ bytes, contentType: tools.Mimes.png.mime });

  if (!icon) throw new Error("seed.source.icon.invalid");

  await di.Adapters.Sources.SourceIcons.found(v.parse(Sources.VO.SourceId, sourceId), icon);
}

export async function addSourceFeedProbeWithoutFeed(di: BootstrapType, host: string) {
  await di.Adapters.Sources.SourceFeedProbes.record(v.parse(Sources.VO.SourceHost, host), null);
}
