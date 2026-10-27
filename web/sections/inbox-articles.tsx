import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import { ArticleRow } from "./article-row";
import { ArticleRowSelect } from "./article-row-select";

export function InboxArticles() {
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  if (articles.data.entries.length === 0) return null;

  return (
    <ui.HairlineList>
      {articles.data.entries.map((article) =>
        newspaper.active ? (
          <ArticleRowSelect key={article.id} {...article} />
        ) : (
          <ArticleRow key={article.id} {...article} />
        ),
      )}
    </ui.HairlineList>
  );
}
