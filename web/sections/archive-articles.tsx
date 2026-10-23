import { archiveRoute } from "../router";
import { ArchiveArticleRow } from "./archive-article-row";

export function ArchiveArticles() {
  const { articles } = archiveRoute.useLoaderData();

  if (articles.data.entries.length === 0) return null;

  return (
    <ul data-bct="alpha-subtle" data-bst="solid" data-bwt="hairline" data-stack="y">
      {articles.data.entries.map((article) => (
        <ArchiveArticleRow key={article.id} {...article} />
      ))}
    </ul>
  );
}
