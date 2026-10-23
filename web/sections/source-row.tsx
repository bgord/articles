import * as bg from "@bgord/ui";
import { Clock, ClockAlert } from "lucide-react";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";
import { SourceFormat } from "../services/source-format";
import { SourceRemove } from "./source-remove";

export function SourceRow(props: { source: SourceListItem; first: boolean }) {
  const t = bg.useTranslations();

  const { source } = props;

  const verdict = t(`source.verdict.${source.quality.verdict}`);
  const overdue = SourceFormat.overdue(source, bg.Clock.now());
  const LatestIcon = overdue ? ClockAlert : Clock;

  return (
    <ui.HairlineRow
      data-cross="center"
      data-fs="sm"
      data-stack="x"
      first={props.first}
      tone="subtle"
      {...ui.Spacing.row}
    >
      <ui.SourceHalo
        alarm={source.alarms.quality}
        initial={source.url.initial}
        quality={source.quality.value}
        title={
          source.quality.value === null
            ? verdict
            : t("source.row.quality", { verdict, quality: source.quality.value })
        }
      />

      <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <div data-transform="truncate" title={source.url.full}>
          <span data-color="neutral-200" data-fw="medium">
            {source.url.host}
          </span>

          <span data-color="neutral-600">{source.url.path}</span>
        </div>

        <div data-color="neutral-500" data-cross="center" data-fs="xs" data-stack="x" {...ui.Gap.related}>
          <span>{t(`source.cadence.${source.cadence}`)}</span>

          {source.lastAddedAt !== null && (
            <span
              data-color={overdue ? "warning-300" : "neutral-600"}
              data-cross="center"
              data-shrink="0"
              data-stack="x"
              title={overdue ? t("source.row.overdue") : undefined}
              {...ui.Gap.inline}
            >
              <LatestIcon data-size="xs" />

              <bg.DateTime format="ago" value={source.lastAddedAt} />
            </span>
          )}
        </div>
      </div>

      <SourceRemove source={source} />
    </ui.HairlineRow>
  );
}
