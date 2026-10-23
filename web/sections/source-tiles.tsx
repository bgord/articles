import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceCadence } from "./source-cadence";

export function SourceTiles() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const format = bg.useDateFormat();
  const timeZone = bg.useTimeZone();
  const { source } = sourceRoute.useLoaderData();

  const { cadence, createdAt, lastAddedAt } = source.data;

  const addedOn = bg.CalendarDay.fromInstant(createdAt, timeZone).toString();

  const days = {
    days: cadence.window,
    daysNoun: pluralize({
      value: cadence.window,
      singular: t("source.cadence.days.singular"),
      plural: t("source.cadence.days.plural"),
      genitive: t("source.cadence.days.genitive"),
    }),
  };

  const cadenceContext =
    cadence.recent > 0
      ? t("source.cadence.title", {
          count: cadence.recent,
          noun: pluralize({
            value: cadence.recent,
            singular: t("source.cadence.noun.singular"),
            plural: t("source.cadence.noun.plural"),
            genitive: t("source.cadence.noun.genitive"),
          }),
          days: cadence.window,
        })
      : lastAddedAt === null
        ? t("source.tile.cadence.waiting")
        : t("source.tile.cadence.silent", days);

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
          {lastAddedAt === null ? "—" : <bg.DateTime format="ago" value={lastAddedAt} />}
        </ui.TileValue>

        <ui.TileContext suppressHydrationWarning>
          {lastAddedAt === null ? t("source.tile.last_article.none") : format.instantFull(lastAddedAt)}
        </ui.TileContext>
      </ui.Tile>

      <ui.Tile>
        <ui.TileHeader>{t("source.tile.added")}</ui.TileHeader>

        <ui.TileValue>{format.full(addedOn)}</ui.TileValue>

        <ui.TileContext>
          <bg.DateTime format="freshness" value={addedOn} />
        </ui.TileContext>
      </ui.Tile>
    </ul>
  );
}
