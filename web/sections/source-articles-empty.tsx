import * as bg from "@bgord/ui";
import { Hourglass } from "lucide-react";
import * as ui from "../components";
import { sourceRoute } from "../router";

export function SourceArticlesEmpty() {
  const t = bg.useTranslations();
  const { source } = sourceRoute.useLoaderData();

  if (source.articles.entries.length > 0) return null;

  return (
    <ui.EmptyState>
      <ui.EmptyStateIcon icon={Hourglass} />

      <ui.EmptyStateMessage>{t("source.articles.empty")}</ui.EmptyStateMessage>

      <small>{t("source.articles.empty.hint")}</small>
    </ui.EmptyState>
  );
}
