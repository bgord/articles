import type { SourceListItem } from "../../modules/sources/queries/list-sources";

const DAYS_IN_WINDOW = 30;
const MS_IN_DAY = 24 * 60 * 60 * 1000;
const OVERDUE_FACTOR = 3;
const MOSTLY_KEPT = 60;
const SOMETIMES_KEPT = 25;

export type SourceVerdict = "alarm" | "new" | "high" | "mid" | "low";

export const SourceFormat = {
  verdict: (source: SourceListItem): SourceVerdict => {
    if (source.alarms.quality) return "alarm";
    if (source.quality === null) return "new";
    if (source.quality >= MOSTLY_KEPT) return "high";
    if (source.quality >= SOMETIMES_KEPT) return "mid";
    return "low";
  },

  overdue: (source: SourceListItem, now: number) =>
    source.recent > 0 &&
    source.lastAddedAt !== null &&
    now - source.lastAddedAt > OVERDUE_FACTOR * ((DAYS_IN_WINDOW * MS_IN_DAY) / source.recent),
};
