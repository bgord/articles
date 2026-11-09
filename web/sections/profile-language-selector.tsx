import * as bg from "@bgord/ui";
import * as ui from "../components";
import { Languages } from "../icons";

export function ProfileLanguageSelector() {
  const t = bg.useTranslations();

  return (
    <ui.Card>
      <ui.CardHeader icon={Languages}>{t("profile.change_language.header")}</ui.CardHeader>

      <ui.LanguageSelector />
    </ui.Card>
  );
}
