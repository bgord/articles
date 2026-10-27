import * as bg from "@bgord/ui";
import type { ArticleArchiveListResponse } from "../../app/http/articles/article-list-archive";
import * as ArticleArchiveFiltersForm from "../../app/services/article-archive-filters-form";
import * as ui from "../components";
import { archiveRoute } from "../router";
import { ArchiveArticleRow } from "./archive-article-row";
import { ArchiveFilters } from "./archive-filters";
import { ArchiveNoMatches } from "./archive-no-matches";

export function ArchiveArticles() {
  const { articles, filters } = archiveRoute.useLoaderData();
  const search = archiveRoute.useSearch();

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

  if (list.entries.length === 0 && ArticleArchiveFiltersForm.Form.isDefault(search)) return null;

  return (
    <div data-stack="y" {...ui.Gap.block}>
      <ArchiveFilters count={list.entries.length} />

      <ArchiveNoMatches />

      {list.entries.length > 0 && (
        <ui.HairlineList>
          {list.entries.map((article) => (
            <ArchiveArticleRow key={article.id} {...article} />
          ))}
        </ui.HairlineList>
      )}

      <ui.LoadMore list={list} />
    </div>
  );
}
