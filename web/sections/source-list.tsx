import { SourceListSortEnum } from "../../app/services/source-list-filters-form";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import { SourceAlarmKindEnum } from "../../modules/sources/value-objects/source-alarm-kind";
import * as ui from "../components";
import { sourcesRoute } from "../router";
import { SourceListFilters } from "./source-list-filters";
import { SourceRow } from "./source-row";

type SourceSort = (a: SourceListItem, b: SourceListItem) => number;

const byActivity: SourceSort = (a, b) => b.cadence.recent - a.cadence.recent;

const byFailing: SourceSort = (a, b) =>
  Number(b.alarms.some((alarm) => alarm.kind === SourceAlarmKindEnum.failing)) -
  Number(a.alarms.some((alarm) => alarm.kind === SourceAlarmKindEnum.failing));

const byName: SourceSort = (a, b) =>
  (a.title ?? a.url.host).localeCompare(b.title ?? b.url.host) || a.url.path.localeCompare(b.url.path);

const sorts: Record<SourceListSortEnum, SourceSort> = {
  [SourceListSortEnum.quality_lowest]: (a, b) =>
    byFailing(a, b) ||
    (a.quality.value ?? Number.POSITIVE_INFINITY) - (b.quality.value ?? Number.POSITIVE_INFINITY) ||
    byActivity(a, b),
  [SourceListSortEnum.quality_highest]: (a, b) =>
    (b.quality.value ?? Number.NEGATIVE_INFINITY) - (a.quality.value ?? Number.NEGATIVE_INFINITY) ||
    byActivity(a, b),
  [SourceListSortEnum.activity_highest]: (a, b) => byActivity(a, b) || byName(a, b),
  [SourceListSortEnum.activity_lowest]: (a, b) => byActivity(b, a) || byName(a, b),
  [SourceListSortEnum.name_a_z]: byName,
  [SourceListSortEnum.name_z_a]: (a, b) => byName(b, a),
};

export function SourceList() {
  const { sources } = sourcesRoute.useLoaderData();
  const search = sourcesRoute.useSearch();

  if (sources.data.length === 0) return null;

  const query = (search.query ?? "").trim().toLowerCase();

  const matching = sources.data
    .filter((source) =>
      [source.title, `${source.url.host}${source.url.path}`].some((text) =>
        text?.toLowerCase().includes(query),
      ),
    )
    .toSorted(sorts[search.sort ?? SourceListSortEnum.quality_lowest]);

  return (
    <div data-stack="y" {...ui.Gap.block}>
      <SourceListFilters />

      <ul data-stack="y">
        {matching.map((source) => (
          <SourceRow key={source.id} {...source} />
        ))}
      </ul>
    </div>
  );
}
