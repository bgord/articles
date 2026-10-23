import { inboxRoute } from "../router";
import { ArticleRow } from "./article-row";

export function InboxArticles() {
  const { articles } = inboxRoute.useLoaderData();

  if (articles.data.length === 0) return null;

  return (
    <ul data-bct="alpha-subtle" data-bst="solid" data-bwt="hairline" data-stack="y">
      {articles.data.map((article) => (
        <ArticleRow key={article.id} {...article} />
      ))}
    </ul>
  );
}
