import * as bg from "@bgord/ui";
import { SearchX } from "lucide-react";
import * as ui from "../components";
import { archiveRoute } from "../router";

export function ArchiveNoMatches() {
  const t = bg.useTranslations();
  const { articles } = archiveRoute.useLoaderData();

  if (articles.data.entries.length > 0) return null;

  return (
    <ui.EmptyState>
      <ui.EmptyStateIcon icon={SearchX} />

      <ui.EmptyStateMessage>{t("archive.no_matches")}</ui.EmptyStateMessage>

      <small>{t("archive.no_matches.hint")}</small>
    </ui.EmptyState>
  );
}
