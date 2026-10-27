import * as bg from "@bgord/ui";
import type { SourceGetResponse } from "../../modules/sources/queries/get-source";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceArticleRow } from "./source-article-row";

export function SourceArticles() {
  const t = bg.useTranslations();
  const { source } = sourceRoute.useLoaderData();

  const list = bg.useLoadMore({
    key: source.data.id,
    first: source.articles,
    load: async (cursor) => {
      const response = await fetch(`/api/sources/${source.data.id}`, {
        method: "QUERY",
        credentials: "include",
        body: JSON.stringify({ cursor }),
      });

      if (!response.ok) return null;

      const page: SourceGetResponse = await response.json();

      return page.articles;
    },
  });

  if (list.entries.length === 0) return null;

  return (
    <div data-stack="y" {...ui.Gap.related}>
      <h2 data-color="neutral-100" data-cross="center" data-fs="sm" data-fw="semibold" data-stack="x">
        {t("source.articles.header")}

        <span
          data-color="neutral-500"
          data-fs="xs"
          data-fw="medium"
          data-lh="none"
          data-ml="2"
          data-transform="font-variant-numeric"
        >
          {source.count}
        </span>
      </h2>

      <ui.HairlineList aria-label={t("source.articles.header")}>
        {list.entries.map((article) => (
          <SourceArticleRow key={article.id} {...article} />
        ))}
      </ui.HairlineList>

      <ui.LoadMore list={list} />
    </div>
  );
}
