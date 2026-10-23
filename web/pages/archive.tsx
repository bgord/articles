import * as bg from "@bgord/ui";
import * as ui from "../components";
import { ArchiveArticles } from "../sections/archive-articles";
import { ArchiveEmpty } from "../sections/archive-empty";
import { ArchiveStatistics } from "../sections/archive-statistics";

export function Archive() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
        <h1>{t("app.archive")}</h1>

        <ArchiveStatistics />
      </div>

      <ArchiveEmpty />

      <ArchiveArticles />
    </ui.Main>
  );
}
