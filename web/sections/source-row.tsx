import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";
import { SourceAvatar, SourceAvatarIdentity } from "./source-avatar";
import { SourceAvatarMarkers } from "./source-avatar-markers";
import { SourceCadence, useSourceCadenceTitle } from "./source-cadence";
import { SourceRemove } from "./source-remove";
import { SourceRingQuality } from "./source-ring-quality";
import { SourceUrl } from "./source-url";

export function SourceRow(props: SourceListItem & { first: boolean }) {
  const cadenceTitle = useSourceCadenceTitle(props.cadence);

  return (
    <ui.HairlineRow
      aria-label={props.url.full}
      data-cross="center"
      data-fs="sm"
      data-stack="x"
      first={props.first}
      tone="subtle"
      {...ui.Spacing.row}
    >
      <Link
        aria-label={props.url.full}
        data-cross="center"
        data-grow="1"
        data-minw="0"
        data-stack="x"
        params={{ sourceId: props.id }}
        to="/sources/$sourceId"
        {...ui.Gap.cluster}
      >
        <SourceAvatar
          identity={<SourceAvatarIdentity {...props} />}
          markers={props.alarms.map((alarm) => SourceAvatarMarkers[alarm.kind])}
          ring={<SourceRingQuality {...props.quality} />}
        />

        <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
          <span data-color="neutral-200" data-fw="medium" data-transform="truncate" title={props.url.full}>
            {props.title ?? <SourceUrl {...props.url} />}
          </span>

          {props.title && (
            <span data-color="neutral-600" data-fs="xs" data-transform="truncate">
              {props.url.host}
              {props.url.path}
            </span>
          )}

          <div data-color="neutral-500" data-cross="center" data-fs="xs" data-stack="x" {...ui.Gap.related}>
            <SourceCadence {...props.cadence} />

            <span className="c-visually-hidden">{cadenceTitle}</span>

            {props.lastAddedAt !== null && (
              <span
                data-color="neutral-600"
                data-cross="center"
                data-shrink="0"
                data-stack="x"
                {...ui.Gap.inline}
              >
                <Clock data-size="xs" />

                <bg.DateTime format="ago" value={props.lastAddedAt} />
              </span>
            )}
          </div>
        </div>
      </Link>

      <SourceRemove {...props} />
    </ui.HairlineRow>
  );
}
