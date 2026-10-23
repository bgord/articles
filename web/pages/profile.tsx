import * as bg from "@bgord/ui";
import * as ui from "../components";

export function Profile() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <h1>{t("profile.header")}</h1>

      <div data-color="neutral-400">{t("profile.placeholder")}</div>
    </ui.Main>
  );
}
