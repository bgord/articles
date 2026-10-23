import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceAvatar } from "./source-avatar";

export function SourceScore() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const { source } = sourceRoute.useLoaderData();

  const { quality, counts, cadence } = source.data;

  const params = {
    kept: counts.kept,
    considered: counts.considered,
    days: cadence.window,
    daysNoun: pluralize({
      value: cadence.window,
      singular: t("source.cadence.days.singular"),
      plural: t("source.cadence.days.plural"),
      genitive: t("source.cadence.days.genitive"),
    }),
  };

  return (
    <div data-cross="center" data-stack="x" {...ui.Gap.block}>
      <SourceAvatar {...source.data} size="lg" />

      <div data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <strong
          data-color={quality === null ? "neutral-600" : "neutral-100"}
          data-fs="3xl"
          data-fw="semibold"
          data-lh="none"
          data-transform="font-variant-numeric"
        >
          {quality === null ? "—" : `${quality}%`}
        </strong>

        <span data-color="neutral-500" data-fs="xs">
          {quality === null ? t("source.score.none", params) : t("source.score.kept", params)}
        </span>
      </div>
    </div>
  );
}
