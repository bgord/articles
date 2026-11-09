import * as bg from "@bgord/ui";
import * as ArticleArchiveFiltersForm from "../../app/services/article-archive-filters-form";
import * as ui from "../components";
import { Archive } from "../icons";
import { archiveRoute } from "../router";

export function ArchiveEmpty() {
  const t = bg.useTranslations();
  const { articles } = archiveRoute.useLoaderData();
  const search = archiveRoute.useSearch();

  if (articles.data.entries.length > 0 || !ArticleArchiveFiltersForm.Form.isDefault(search)) return null;

  return (
    <ui.EmptyState>
      <ui.EmptyStateIcon icon={Archive} />

      <ui.EmptyStateMessage>{t("archive.empty")}</ui.EmptyStateMessage>

      <small>{t("archive.empty.hint")}</small>
    </ui.EmptyState>
  );
}
