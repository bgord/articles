import * as bg from "@bgord/ui";
import type { SourceQualityView } from "../../modules/sources/services/source-quality";
import * as ui from "../components";

export function SourceQualityRing(props: SourceQualityView) {
  const t = bg.useTranslations();

  const label =
    props.value === null ? t("source.avatar.new") : t("source.avatar.kept", { quality: props.value });

  return (
    <ui.SourceAvatarLayer aria-label={label} role="img" title={label}>
      {props.value === null ? <ui.SourceRingDotted /> : <ui.SourceRingFilled progress={props.value} />}
    </ui.SourceAvatarLayer>
  );
}
