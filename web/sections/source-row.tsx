import * as bg from "@bgord/ui";
import { Clock } from "lucide-react";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";
import { SourceAvatar } from "./source-avatar";
import { SourceCadence } from "./source-cadence";
import { SourceRemove } from "./source-remove";

export function SourceRow(props: { source: SourceListItem; first: boolean }) {
  const { source } = props;

  return (
    <ui.HairlineRow
      data-cross="center"
      data-fs="sm"
      data-stack="x"
      first={props.first}
      tone="subtle"
      {...ui.Spacing.row}
    >
      <SourceAvatar {...source} />

      <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <div data-transform="truncate" title={source.url.full}>
          <span data-color="neutral-200" data-fw="medium">
            {source.url.host}
          </span>

          <span data-color="neutral-600">{source.url.path}</span>
        </div>

        <div data-color="neutral-500" data-cross="center" data-fs="xs" data-stack="x" {...ui.Gap.related}>
          <SourceCadence {...source.cadence} />

          {source.lastAddedAt !== null && (
            <span
              data-color="neutral-600"
              data-cross="center"
              data-shrink="0"
              data-stack="x"
              {...ui.Gap.inline}
            >
              <Clock data-size="xs" />

              <bg.DateTime format="ago" value={source.lastAddedAt} />
            </span>
          )}
        </div>
      </div>

      <SourceRemove source={source} />
    </ui.HairlineRow>
  );
}
