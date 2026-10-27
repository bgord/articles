import * as bg from "@bgord/ui";
import { Languages } from "lucide-react";
import * as ui from "../components";

export function ProfileLanguageSelector() {
  const t = bg.useTranslations();

  return (
    <ui.Card>
      <ui.CardHeader icon={Languages}>{t("profile.change_language.header")}</ui.CardHeader>

      <ui.LanguageSelector />
    </ui.Card>
  );
}
