import * as bg from "@bgord/ui";
import { sourcesRoute } from "../router";

export function SourcesSummary() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const { sources } = sourcesRoute.useLoaderData();

  if (sources.data.length === 0) return null;

  return (
    <small data-color="neutral-500">
      {t("source.list.count", {
        count: sources.data.length,
        noun: pluralize({
          value: sources.data.length,
          singular: t("source.list.noun.singular"),
          plural: t("source.list.noun.plural"),
          genitive: t("source.list.noun.genitive"),
        }),
      })}
    </small>
  );
}
