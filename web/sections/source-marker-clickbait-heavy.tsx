import * as bg from "@bgord/ui";
import { FishingHook } from "lucide-react";
import * as ui from "../components";

export function SourceMarkerClickbaitHeavy() {
  const t = bg.useTranslations();

  return (
    <ui.SourceAvatarBadge label={t("source.marker.clickbait_heavy")} slot="top-left" tone="subtle">
      <FishingHook strokeWidth={3} {...bg.Rhythm(11).times(1).style.square} />
    </ui.SourceAvatarBadge>
  );
}
