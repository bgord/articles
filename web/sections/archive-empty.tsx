import * as bg from "@bgord/ui";
import { Archive } from "lucide-react";
import * as ui from "../components";
import { archiveRoute } from "../router";

export function ArchiveEmpty() {
  const t = bg.useTranslations();
  const { articles } = archiveRoute.useLoaderData();

  if (articles.data.entries.length > 0) return null;

  return (
    <ui.EmptyState>
      <ui.EmptyStateIcon icon={Archive} />

      <ui.EmptyStateMessage>{t("archive.empty")}</ui.EmptyStateMessage>

      <small>{t("archive.empty.hint")}</small>
    </ui.EmptyState>
  );
}
