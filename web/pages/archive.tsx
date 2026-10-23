import * as bg from "@bgord/ui";
import * as ui from "../components";
import { ArchiveArticles } from "../sections/archive-articles";
import { ArchiveEmpty } from "../sections/archive-empty";

export function Archive() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <h1>{t("app.archive")}</h1>

      <ArchiveEmpty />

      <ArchiveArticles />
    </ui.Main>
  );
}
