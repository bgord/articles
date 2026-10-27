import * as bg from "@bgord/ui";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import * as ArticleArchiveFiltersForm from "../../app/services/article-archive-filters-form";
import type { ArticleArchiveCursorType } from "../../modules/articles/value-objects/article-archive-cursor";
import * as ui from "../components";
import { ArticleCursorContext, useArticleCursorState } from "../hooks/use-article-cursor";
import { archiveRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArchiveArticleRow } from "./archive-article-row";
import { ArchiveFilters } from "./archive-filters";
import { ArchiveNoMatches } from "./archive-no-matches";

export function ArchiveArticles(props: {
  list: bg.UseLoadMoreReturnType<ArticleArchiveEntry, ArticleArchiveCursorType>;
}) {
  const { list } = props;
  const search = archiveRoute.useSearch();

  const cursor = useArticleCursorState(list.entries.map((article) => article.id));

  bg.useShortcuts({
    [ShortcutDefinitions.NextArticle.trigger]: () => {
      cursor.next();

      const nearEnd = cursor.index >= list.entries.length - 3;

      if (nearEnd && list.next !== null && list.state !== bg.LoadMoreState.loading) list.more();
    },
    [ShortcutDefinitions.PreviousArticle.trigger]: cursor.previous,
    [ShortcutDefinitions.FirstArticle.trigger]: cursor.first,
    [ShortcutDefinitions.LastArticle.trigger]: cursor.last,
    [ShortcutDefinitions.DeselectArticle.trigger]: (event) => {
      if (event.target instanceof Element && event.target.closest("dialog")) return;
      cursor.clear();
    },
  });

  if (list.entries.length === 0 && ArticleArchiveFiltersForm.Form.isDefault(search)) return null;

  return (
    <div data-stack="y" {...ui.Gap.block}>
      <ArchiveFilters />

      <ArchiveNoMatches />

      {list.entries.length > 0 && (
        <ArticleCursorContext.Provider value={cursor}>
          <ui.HairlineList>
            {list.entries.map((article) => (
              <ArchiveArticleRow key={article.id} {...article} />
            ))}
          </ui.HairlineList>
        </ArticleCursorContext.Provider>
      )}

      <ui.LoadMore list={list} />
    </div>
  );
}
