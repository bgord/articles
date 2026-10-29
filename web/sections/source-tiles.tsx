import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceCadence, useDaysNoun } from "./source-cadence";

export function SourceTiles() {
  const t = bg.useTranslations();
  const daysNoun = useDaysNoun();
  const format = bg.useDateFormat();
  const timeZone = bg.useTimeZone();
  const { source } = sourceRoute.useLoaderData();

  const { cadence, clickbait, createdAt, lastAddedAt } = source.data;

  const addedOn = bg.CalendarDay.fromInstant(createdAt, timeZone).toString();

  const cadenceContext =
    cadence.recent > 0
      ? t("source.tile.cadence.recent", {
          count: cadence.recent,
          days: cadence.window,
          daysNoun: daysNoun(cadence.window),
        })
      : lastAddedAt === null
        ? t("source.tile.cadence.waiting")
        : null;

  const clickbaitParams = {
    clickbait: clickbait.clickbait,
    assessed: clickbait.assessed,
    days: clickbait.window,
    daysNoun: daysNoun(clickbait.window),
  };

  return (
    <ui.Tiles {...ui.Gap.cluster}>
      <ui.Tile>
        <ui.TileHeader>{t("source.tile.cadence")}</ui.TileHeader>

        <ui.TileValue>
          <SourceCadence {...cadence} />
        </ui.TileValue>

        {cadenceContext !== null && <ui.TileContext>{cadenceContext}</ui.TileContext>}
      </ui.Tile>

      <ui.Tile>
        <ui.TileHeader>{t("source.tile.clickbait")}</ui.TileHeader>

        <ui.TileValue data-transform="font-variant-numeric">
          {clickbait.value === null ? "—" : `${clickbait.value}%`}
        </ui.TileValue>

        <ui.TileContext>
          {clickbait.value === null
            ? t("source.tile.clickbait.none", clickbaitParams)
            : t("source.tile.clickbait.share", clickbaitParams)}
        </ui.TileContext>
      </ui.Tile>

      <ui.Tile>
        <ui.TileHeader>{t("source.tile.last_article")}</ui.TileHeader>

        <ui.TileValue data-transform="upper-first">
          {lastAddedAt === null ? "—" : <bg.DateTime format="ago" value={lastAddedAt} />}
        </ui.TileValue>

        <ui.TileContext suppressHydrationWarning>
          {lastAddedAt === null ? t("source.tile.last_article.none") : format.instantFull(lastAddedAt)}
        </ui.TileContext>
      </ui.Tile>

      <ui.Tile>
        <ui.TileHeader>{t("source.tile.added")}</ui.TileHeader>

        <ui.TileValue>{format.full(addedOn)}</ui.TileValue>

        <ui.TileContext data-transform="upper-first">
          <bg.DateTime format="freshness" value={addedOn} />
        </ui.TileContext>
      </ui.Tile>
    </ui.Tiles>
  );
}
