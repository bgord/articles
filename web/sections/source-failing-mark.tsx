import * as bg from "@bgord/ui";
import * as ui from "../components";

export function SourceFailingMark() {
  const t = bg.useTranslations();

  return (
    <ui.SourceAvatarBadge label={t("source.mark.failing")} slot="bottom-right">
      !
    </ui.SourceAvatarBadge>
  );
}
