import * as bg from "@bgord/ui";
import type { SourceCadenceView } from "../../modules/sources/queries/list-sources";

export function SourceCadence(props: SourceCadenceView) {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();

  return (
    <span
      title={t("source.cadence.title", {
        count: props.recent,
        noun: pluralize({
          value: props.recent,
          singular: t("source.cadence.noun.singular"),
          plural: t("source.cadence.noun.plural"),
          genitive: t("source.cadence.noun.genitive"),
        }),
        days: props.window,
      })}
    >
      {t(`source.cadence.${props.value}`, {
        days: props.window,
        daysNoun: pluralize({
          value: props.window,
          singular: t("source.cadence.days.singular"),
          plural: t("source.cadence.days.plural"),
          genitive: t("source.cadence.days.genitive"),
        }),
      })}
    </span>
  );
}
