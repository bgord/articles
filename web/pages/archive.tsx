import * as bg from "@bgord/ui";
import { api } from "../api";
import * as ui from "../components";
import { useHistoryEntry } from "../hooks/use-history-entry";
import { archiveRoute } from "../router";
import { ArchiveArticles } from "../sections/archive-articles";
import { ArchiveEmpty } from "../sections/archive-empty";
import { ArchiveStatistics } from "../sections/archive-statistics";

export function Archive() {
  const t = bg.useTranslations();
  const { articles, filters } = archiveRoute.useLoaderData();
  const entry = useHistoryEntry();

  const list = bg.useLoadMore({
    key: filters,
    first: articles.data,
    load: async (cursor) => (await api.query("/articles/archive", { body: { ...filters, cursor } })).data,
    memory: entry,
  });

  return (
    <ui.Main>
      <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
        <h1 data-cross="center" data-stack="x">
          {t("app.archive")}

          {articles.count > 0 && <ui.HeadingCount count={articles.count} />}
        </h1>

        <ArchiveStatistics />
      </div>

      <ArchiveEmpty />

      <ArchiveArticles list={list} />
    </ui.Main>
  );
}
