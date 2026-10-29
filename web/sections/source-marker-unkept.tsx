import * as bg from "@bgord/ui";
import * as ui from "../components";

export function SourceMarkerUnkept() {
  const t = bg.useTranslations();

  return (
    <ui.SourceAvatarLayer aria-label={t("source.marker.unkept")} role="img" title={t("source.marker.unkept")}>
      <ui.SourceRingDanger />
    </ui.SourceAvatarLayer>
  );
}
