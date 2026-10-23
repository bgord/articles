import type { SourceListItem } from "../../modules/sources/queries/list-sources";

const DAYS_IN_WINDOW = 30;
const MS_IN_DAY = 24 * 60 * 60 * 1000;
const OVERDUE_FACTOR = 3;
const MOSTLY_KEPT = 60;
const SOMETIMES_KEPT = 25;

export type SourceVerdict = "alarm" | "new" | "high" | "mid" | "low";

export type SourceCadence =
  "empty" | "silent" | "several_daily" | "daily" | "few_weekly" | "weekly" | "monthly";

export const SourceFormat = {
  host: (url: string) => new URL(url).hostname.replace(/^www\./, ""),

  path: (url: string) => {
    const { pathname, search } = new URL(url);

    return pathname + search;
  },

  initial: (url: string) => (SourceFormat.host(url)[0] ?? "").toUpperCase(),

  verdict: (source: SourceListItem): SourceVerdict => {
    if (source.alarms.quality) return "alarm";
    if (source.quality === null) return "new";
    if (source.quality >= MOSTLY_KEPT) return "high";
    if (source.quality >= SOMETIMES_KEPT) return "mid";
    return "low";
  },

  cadence: (source: SourceListItem): SourceCadence => {
    if (source.recent === 0) return source.lastAddedAt === null ? "empty" : "silent";

    const perDay = source.recent / DAYS_IN_WINDOW;

    if (perDay >= 3) return "several_daily";
    if (perDay >= 1) return "daily";
    if (perDay * 7 >= 2) return "few_weekly";
    if (perDay * 7 >= 1) return "weekly";
    return "monthly";
  },

  overdue: (source: SourceListItem, now: number) =>
    source.recent > 0 &&
    source.lastAddedAt !== null &&
    now - source.lastAddedAt > OVERDUE_FACTOR * ((DAYS_IN_WINDOW * MS_IN_DAY) / source.recent),
};
