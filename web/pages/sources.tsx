import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourcesRoute } from "../router";
import { SourceAdd } from "../sections/source-add";
import { SourceList } from "../sections/source-list";
import { SourcesEmpty } from "../sections/sources-empty";

export function Sources() {
  const t = bg.useTranslations();
  const { sources } = sourcesRoute.useLoaderData();

  return (
    <ui.Main>
      <div data-cross="center" data-main="between" data-stack="x" {...ui.Gap.cluster}>
        <h1 data-cross="center" data-stack="x">
          {t("source.list.header")}

          {sources.data.length > 0 && <ui.HeadingCount count={sources.data.length} />}
        </h1>

        <SourceAdd />
      </div>

      <SourcesEmpty />

      <SourceList />
    </ui.Main>
  );
}
