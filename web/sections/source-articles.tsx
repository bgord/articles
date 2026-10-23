import * as bg from "@bgord/ui";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceArticleRow } from "./source-article-row";

export function SourceArticles() {
  const t = bg.useTranslations();
  const { source } = sourceRoute.useLoaderData();

  if (source.articles.length === 0) return null;

  return (
    <div data-stack="y" {...ui.Gap.related}>
      <div data-cross="baseline" data-main="between" data-stack="x" {...ui.Gap.inline}>
        <h2 data-color="neutral-100" data-fs="sm" data-fw="semibold">
          {t("source.articles.header")}
        </h2>

        <small data-color="neutral-600" data-fs="xs">
          {source.articles.length}
        </small>
      </div>

      <ul data-bct="alpha-subtle" data-bst="solid" data-bwt="hairline" data-stack="y">
        {source.articles.map((article) => (
          <SourceArticleRow key={article.id} {...article} />
        ))}
      </ul>
    </div>
  );
}
