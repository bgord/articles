import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceAvatar, SourceAvatarIdentity } from "./source-avatar";
import { SourceAvatarMarkers } from "./source-avatar-markers";
import { SourceRingQuality } from "./source-ring-quality";

export function SourceScore() {
  const t = bg.useTranslations();
  const { source } = sourceRoute.useLoaderData();

  const { quality } = source.data;

  const params = {
    kept: quality.kept,
    considered: quality.considered,
    days: quality.window,
  };

  return (
    <div data-cross="center" data-stack="x" {...ui.Gap.block}>
      <SourceAvatar
        identity={<SourceAvatarIdentity {...source.data} />}
        markers={source.data.alarms.map((alarm) => SourceAvatarMarkers[alarm.kind])}
        ring={<SourceRingQuality {...quality} />}
        size="lg"
      />

      <div data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <strong
          data-color={quality.value === null ? "neutral-600" : "neutral-100"}
          data-fs="3xl"
          data-fw="semibold"
          data-lh="none"
          data-transform="font-variant-numeric"
        >
          {quality.value === null ? "—" : `${quality.value}%`}
        </strong>

        <span data-color="neutral-500" data-fs="xs">
          {quality.value === null ? t("source.score.none", params) : t("source.score.kept", params)}
        </span>
      </div>
    </div>
  );
}
