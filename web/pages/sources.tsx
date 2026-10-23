import * as bg from "@bgord/ui";
import * as ui from "../components";
import { SourceAdd } from "../sections/source-add";

export function Sources() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <h1>{t("source.list.header")}</h1>

      <SourceAdd />
    </ui.Main>
  );
}
