import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import * as ui from "../components";
import { Check, RefreshCw } from "../icons";
import { inboxRoute } from "../router";

export function InboxRefresh(props: React.JSX.IntrinsicElements["button"]) {
  const t = bg.useTranslations();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "done">("idle");

  const Icon = state === "done" ? Check : RefreshCw;

  return (
    <ui.IconButton
      {...props}
      aria-label={state === "done" ? t("inbox.refresh.done") : t("inbox.refresh.cta")}
      onClick={async () => {
        await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
        setState("done");

        await new Promise((resolve) => setTimeout(resolve, 2000));
        setState("idle");
      }}
      tone={state === "done" ? "brand" : "neutral"}
    >
      <Icon data-size="sm" />
    </ui.IconButton>
  );
}
