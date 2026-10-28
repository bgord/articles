import * as bg from "@bgord/ui";
import type { SourceCadenceView } from "../../modules/sources/services/source-cadence";

export function useDaysNoun() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();

  return (days: number) =>
    pluralize({
      value: days,
      singular: t("source.cadence.days.singular"),
      plural: t("source.cadence.days.plural"),
      genitive: t("source.cadence.days.genitive"),
    });
}

export function useSourceCadenceTitle(cadence: SourceCadenceView) {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();

  return t("source.cadence.title", {
    count: cadence.recent,
    noun: pluralize({
      value: cadence.recent,
      singular: t("source.cadence.noun.singular"),
      plural: t("source.cadence.noun.plural"),
      genitive: t("source.cadence.noun.genitive"),
    }),
    days: cadence.window,
  });
}

export function SourceCadence(props: SourceCadenceView) {
  const t = bg.useTranslations();
  const daysNoun = useDaysNoun();
  const title = useSourceCadenceTitle(props);

  return (
    <span title={title}>
      {t(`source.cadence.${props.value}`, { days: props.window, daysNoun: daysNoun(props.window) })}
    </span>
  );
}
