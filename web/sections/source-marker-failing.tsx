import * as bg from "@bgord/ui";
import * as ui from "../components";

export function SourceMarkerFailing() {
  const t = bg.useTranslations();

  return (
    <ui.SourceAvatarBadge label={t("source.marker.failing")} slot="bottom-right">
      <span aria-hidden data-fw="bold">
        !
      </span>
    </ui.SourceAvatarBadge>
  );
}
