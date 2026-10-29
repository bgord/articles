import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceCadence, useDaysNoun, useSourceCadenceTitle } from "./source-cadence";

export function SourceTiles() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const daysNoun = useDaysNoun();
  const format = bg.useDateFormat();
  const timeZone = bg.useTimeZone();
  const { source } = sourceRoute.useLoaderData();

  const { cadence, clickbait, createdAt, lastAddedAt } = source.data;

  const cadenceTitle = useSourceCadenceTitle(cadence);

  const addedOn = bg.CalendarDay.fromInstant(createdAt, timeZone).toString();

  const cadenceContext =
    cadence.recent > 0
      ? cadenceTitle
      : lastAddedAt === null
        ? t("source.tile.cadence.waiting")
        : t("source.tile.cadence.silent", { days: cadence.window, daysNoun: daysNoun(cadence.window) });

  const clickbaitParams = {
    clickbait: clickbait.clickbait,
    assessed: clickbait.assessed,
    noun: pluralize({
      value: clickbait.assessed,
      singular: t("source.score.noun.singular"),
      plural: t("source.score.noun.plural"),
      genitive: t("source.score.noun.genitive"),
    }),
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

        <ui.TileContext>{cadenceContext}</ui.TileContext>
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
