import * as bg from "@bgord/ui";
import * as ui from "../components";
import { Rss } from "../icons";
import { sourcesRoute } from "../router";

export function SourcesEmpty() {
  const t = bg.useTranslations();
  const { sources } = sourcesRoute.useLoaderData();

  if (sources.data.length > 0) return null;

  return (
    <ui.EmptyState>
      <ui.EmptyStateIcon icon={Rss} />

      <ui.EmptyStateMessage>{t("source.list.empty")}</ui.EmptyStateMessage>

      <small>{t("source.list.empty.hint")}</small>
    </ui.EmptyState>
  );
}
