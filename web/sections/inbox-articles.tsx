import * as bg from "@bgord/ui";
import type { ArticleUnreadResponse } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { ArticleCursorContext, useArticleCursorState } from "../hooks/use-article-cursor";
import { useArticleUndo } from "../hooks/use-article-undo";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";
import { ArticleRow } from "./article-row";
import { ArticleRowSelect } from "./article-row-select";
import { ArticleUndo } from "./article-undo";

export function InboxArticles() {
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();
  const undo = useArticleUndo();

  const list = bg.useLoadMore({
    key: null,
    first: articles.data,
    load: async (cursor) => {
      const response = await fetch("/api/articles/unread", {
        method: "QUERY",
        credentials: "include",
        body: JSON.stringify({ cursor }),
      });

      if (!response.ok) return null;

      const page: ArticleUnreadResponse = await response.json();

      return page.data;
    },
  });

  const cursor = useArticleCursorState(list.entries.map((article) => article.id));

  bg.useShortcuts(
    {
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
    },
    { enabled: !newspaper.active },
  );

  return (
    <ArticleCursorContext.Provider value={newspaper.active ? undefined : cursor}>
      {list.entries.length > 0 && (
        <>
          <ui.HairlineList>
            {list.entries.map((article) =>
              newspaper.active ? (
                <ArticleRowSelect key={article.id} {...article} />
              ) : (
                <ArticleRow key={article.id} {...article} />
              ),
            )}
          </ui.HairlineList>

          <ui.LoadMore list={list} />
        </>
      )}

      {undo.entry && <ArticleUndo key={undo.entry.id} {...undo.entry} />}
    </ArticleCursorContext.Provider>
  );
}
