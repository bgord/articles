import * as bg from "@bgord/ui";
import type { SourceCadenceView } from "../../modules/sources/services/source-cadence";

export function useSourceCadenceTitle(cadence: SourceCadenceView) {
  const t = bg.useTranslations();

  return t("source.cadence.title", { count: cadence.recent, days: cadence.window });
}

export function SourceCadence(props: SourceCadenceView) {
  const t = bg.useTranslations();
  const title = useSourceCadenceTitle(props);

  return <span title={title}>{t(`source.cadence.${props.value}`, { days: props.window })}</span>;
}
