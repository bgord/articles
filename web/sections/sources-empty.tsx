import * as bg from "@bgord/ui";
import { Rss } from "lucide-react";
import * as ui from "../components";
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
