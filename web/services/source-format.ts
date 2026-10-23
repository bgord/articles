import type { SourceListItem } from "../../modules/sources/queries/list-sources";

const DAYS_IN_WINDOW = 30;
const MS_IN_DAY = 24 * 60 * 60 * 1000;
const OVERDUE_FACTOR = 3;

export const SourceFormat = {
  overdue: (source: SourceListItem, now: number) =>
    source.recent > 0 &&
    source.lastAddedAt !== null &&
    now - source.lastAddedAt > OVERDUE_FACTOR * ((DAYS_IN_WINDOW * MS_IN_DAY) / source.recent),
};
