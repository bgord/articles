import * as bg from "@bgord/ui";
import { BellDot } from "lucide-react";
import { useEffect, useState } from "react";
import * as ui from "../components";

export function ProfileAppBadge() {
  const t = bg.useTranslations();
  const [permission, setPermission] = useState<NotificationPermission | null>(null);

  useEffect(() => {
    if ("Notification" in window && "setAppBadge" in navigator) setPermission(Notification.permission);
  }, []);

  if (!permission) return null;

  return (
    <ui.Card>
      <ui.CardHeader
        end={
          permission === "default" && (
            <button
              className="c-button"
              data-variant="secondary"
              onClick={async () => setPermission(await Notification.requestPermission())}
              type="button"
            >
              {t("profile.app_badge.cta")}
            </button>
          )
        }
        icon={BellDot}
      >
        {t("profile.app_badge.header")}
      </ui.CardHeader>

      <ui.CardHint>{t(`profile.app_badge.${permission}`)}</ui.CardHint>
    </ui.Card>
  );
}
