import * as bg from "@bgord/ui";
import { Unplug } from "lucide-react";
import * as ui from "../components";

export function SourceMarkerFailing() {
  const t = bg.useTranslations();

  return (
    <ui.SourceAvatarBadge label={t("source.marker.failing")} slot="bottom-right">
      <Unplug {...bg.Rhythm(8).times(1).style.square} />
    </ui.SourceAvatarBadge>
  );
}
