import * as bg from "@bgord/ui";
import { api } from "../api";
import * as ui from "../components";
import {
  ArticleCursorContext,
  useArticleCursorState,
  useArticleListShortcuts,
} from "../hooks/use-article-cursor";
import { useArticleUndo } from "../hooks/use-article-undo";
import { useHistoryEntry } from "../hooks/use-history-entry";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import { ArticleRow } from "./article-row";
import { ArticleRowSelect } from "./article-row-select";
import { ArticleUndo } from "./article-undo";
import { InboxSwipeHint } from "./inbox-swipe-hint";

export function InboxArticles() {
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();
  const undo = useArticleUndo();
  const entry = useHistoryEntry();

  const list = bg.useLoadMore({
    key: null,
    first: articles.data,
    load: async (cursor) => (await api.query("/articles/unread", { body: { cursor } })).data,
    memory: entry,
  });

  const cursor = useArticleCursorState(list.entries.map((article) => article.id));

  useArticleListShortcuts(cursor, list, { enabled: !newspaper.active });

  return (
    <ArticleCursorContext.Provider value={newspaper.active ? undefined : cursor}>
      {list.entries.length > 0 && (
        <>
          {!newspaper.active && <InboxSwipeHint />}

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
