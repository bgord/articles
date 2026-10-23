import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";
import { ArticleRow } from "./article-row";
import { ArticleRowSelect } from "./article-row-select";

export function InboxArticles() {
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  if (articles.data.length === 0) return null;

  return (
    <ul data-bct="alpha-subtle" data-bst="solid" data-bwt="hairline" data-stack="y">
      {articles.data.map((article) =>
        newspaper.active ? (
          <ArticleRowSelect key={article.id} {...article} />
        ) : (
          <ArticleRow key={article.id} {...article} />
        ),
      )}
    </ul>
  );
}
