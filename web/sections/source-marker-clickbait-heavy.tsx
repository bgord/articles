import * as bg from "@bgord/ui";
import { FishingHook } from "lucide-react";
import * as ui from "../components";

export function SourceMarkerClickbaitHeavy() {
  const t = bg.useTranslations();

  return (
    <ui.SourceAvatarBadge label={t("source.marker.clickbait_heavy")} slot="top-left">
      <FishingHook strokeWidth={3} {...bg.Rhythm(14).times(1).style.square} />
    </ui.SourceAvatarBadge>
  );
}
