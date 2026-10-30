import * as bg from "@bgord/ui";
import { Newspaper } from "lucide-react";
import * as ui from "../components";
import { newspapersRoute } from "../router";

export function NewspapersEmpty() {
  const t = bg.useTranslations();
  const { newspapers } = newspapersRoute.useLoaderData();

  if (newspapers.data.entries.length > 0) return null;

  return (
    <ui.EmptyState>
      <ui.EmptyStateIcon icon={Newspaper} />

      <ui.EmptyStateMessage>{t("newspaper.list.empty")}</ui.EmptyStateMessage>

      <small>{t("newspaper.list.empty.hint")}</small>
    </ui.EmptyState>
  );
}
