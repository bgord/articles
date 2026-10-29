import * as bg from "@bgord/ui";
import * as ui from "../components";

export function SourceUnkeptMark() {
  const t = bg.useTranslations();

  return (
    <ui.SourceAvatarLayer aria-label={t("source.mark.unkept")} role="img" title={t("source.mark.unkept")}>
      <ui.SourceRingDanger />
    </ui.SourceAvatarLayer>
  );
}
