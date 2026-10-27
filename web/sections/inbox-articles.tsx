import * as bg from "@bgord/ui";
import type { ArticleUnreadResponse } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import { ArticleRow } from "./article-row";
import { ArticleRowSelect } from "./article-row-select";

export function InboxArticles() {
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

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

  if (list.entries.length === 0) return null;

  return (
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
  );
}
