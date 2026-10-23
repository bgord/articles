import * as ArticleArchiveFiltersForm from "../../app/services/article-archive-filters-form";
import * as ui from "../components";
import { archiveRoute } from "../router";
import { ArchiveArticleRow } from "./archive-article-row";
import { ArchiveFilters } from "./archive-filters";
import { ArchiveNoMatches } from "./archive-no-matches";

export function ArchiveArticles() {
  const { articles } = archiveRoute.useLoaderData();
  const search = archiveRoute.useSearch();

  if (articles.data.entries.length === 0 && ArticleArchiveFiltersForm.Form.isDefault(search)) return null;

  return (
    <div data-stack="y" {...ui.Gap.block}>
      <ArchiveFilters />

      <ArchiveNoMatches />

      {articles.data.entries.length > 0 && (
        <ul data-bct="alpha-subtle" data-bst="solid" data-bwt="hairline" data-stack="y">
          {articles.data.entries.map((article) => (
            <ArchiveArticleRow key={article.id} {...article} />
          ))}
        </ul>
      )}
    </div>
  );
}
