import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceCadence, useDaysNoun, useSourceCadenceTitle } from "./source-cadence";

export function SourceTiles() {
  const t = bg.useTranslations();
  const daysNoun = useDaysNoun();
  const format = bg.useDateFormat();
  const timeZone = bg.useTimeZone();
  const { source } = sourceRoute.useLoaderData();

  const { cadence, createdAt, lastAddedAt } = source.data;

  const cadenceTitle = useSourceCadenceTitle(cadence);

  const addedOn = bg.CalendarDay.fromInstant(createdAt, timeZone).toString();

  const cadenceContext =
    cadence.recent > 0
      ? cadenceTitle
      : lastAddedAt === null
        ? t("source.tile.cadence.waiting")
        : t("source.tile.cadence.silent", { days: cadence.window, daysNoun: daysNoun(cadence.window) });

  return (
    <ul data-cross="stretch" data-stack="x" data-wrap="wrap" {...ui.Gap.cluster}>
      <ui.Tile>
        <ui.TileHeader>{t("source.tile.cadence")}</ui.TileHeader>

        <ui.TileValue>
          <SourceCadence {...cadence} />
        </ui.TileValue>

        <ui.TileContext>{cadenceContext}</ui.TileContext>
      </ui.Tile>

      <ui.Tile>
        <ui.TileHeader>{t("source.tile.last_article")}</ui.TileHeader>

        <ui.TileValue>
          {lastAddedAt === null ? (
            "—"
          ) : (
            <bg.DateTime data-transform="capitalize" format="ago" value={lastAddedAt} />
          )}
        </ui.TileValue>

        <ui.TileContext suppressHydrationWarning>
          {lastAddedAt === null ? t("source.tile.last_article.none") : format.instantFull(lastAddedAt)}
        </ui.TileContext>
      </ui.Tile>

      <ui.Tile>
        <ui.TileHeader>{t("source.tile.added")}</ui.TileHeader>

        <ui.TileValue>{format.full(addedOn)}</ui.TileValue>

        <ui.TileContext>
          <bg.DateTime data-transform="capitalize" format="freshness" value={addedOn} />
        </ui.TileContext>
      </ui.Tile>
    </ul>
  );
}
