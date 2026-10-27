import * as bg from "@bgord/ui";
import type { ArticleArchiveListResponse } from "../../app/http/articles/article-list-archive";
import * as ui from "../components";
import { archiveRoute } from "../router";
import { ArchiveArticles } from "../sections/archive-articles";
import { ArchiveEmpty } from "../sections/archive-empty";
import { ArchiveStatistics } from "../sections/archive-statistics";

export function Archive() {
  const t = bg.useTranslations();
  const { articles, filters } = archiveRoute.useLoaderData();

  const list = bg.useLoadMore({
    key: filters,
    first: articles.data,
    load: async (cursor) => {
      const response = await fetch("/api/articles/archive", {
        method: "QUERY",
        credentials: "include",
        body: JSON.stringify({ ...filters, cursor }),
      });

      if (!response.ok) return null;

      const page: ArticleArchiveListResponse = await response.json();

      return page.data;
    },
  });

  return (
    <ui.Main>
      <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
        <h1 data-cross="center" data-stack="x">
          {t("app.archive")}

          {list.entries.length > 0 && <ui.HeadingCount count={list.entries.length} />}
        </h1>

        <ArchiveStatistics />
      </div>

      <ArchiveEmpty />

      <ArchiveArticles list={list} />
    </ui.Main>
  );
}
