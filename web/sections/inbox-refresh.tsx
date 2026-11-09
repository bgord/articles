import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import * as ui from "../components";
import { inboxRoute } from "../router";

export function InboxRefresh(props: React.JSX.IntrinsicElements["button"]) {
  const t = bg.useTranslations();
  const router = useRouter();

  return (
    <ui.IconButton
      {...props}
      aria-label={t("inbox.refresh.cta")}
      onClick={() => router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true })}
    >
      <RefreshCw data-size="sm" />
    </ui.IconButton>
  );
}
