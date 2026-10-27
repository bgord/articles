import * as bg from "@bgord/ui";
import { Inbox } from "lucide-react";
import * as ui from "../components";
import { inboxRoute } from "../router";

export function InboxEmpty() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();

  if (articles.data.entries.length > 0) return null;

  return (
    <ui.EmptyState>
      <ui.EmptyStateIcon icon={Inbox} />

      <ui.EmptyStateMessage>{t("inbox.empty")}</ui.EmptyStateMessage>

      <small>{t("inbox.empty.hint")}</small>
    </ui.EmptyState>
  );
}
