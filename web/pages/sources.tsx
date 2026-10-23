import * as bg from "@bgord/ui";
import * as ui from "../components";
import { SourceAdd } from "../sections/source-add";
import { SourceList } from "../sections/source-list";
import { SourcesEmpty } from "../sections/sources-empty";
import { SourcesSummary } from "../sections/sources-summary";

export function Sources() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <div data-stack="y" {...ui.Gap.inline}>
        <h1>{t("source.list.header")}</h1>

        <SourcesSummary />
      </div>

      <SourceAdd />

      <SourcesEmpty />

      <SourceList />
    </ui.Main>
  );
}
