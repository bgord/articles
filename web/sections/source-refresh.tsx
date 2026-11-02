import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { sourceRoute } from "../router";

export function SourceRefresh() {
  const t = bg.useTranslations();
  const router = useRouter();

  return (
    <bg.MenuItem
      onClick={() => router.invalidate({ filter: (match) => match.routeId === sourceRoute.id, sync: true })}
    >
      <RefreshCw data-size="sm" />
      {t("source.refresh.cta")}
    </bg.MenuItem>
  );
}
