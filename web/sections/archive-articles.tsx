import * as bg from "@bgord/ui";
import { ChevronsDown } from "lucide-react";
import { useState } from "react";
import type { ArticleArchiveListResponse } from "../../app/http/articles/article-list-archive";
import * as ArticleArchiveFiltersForm from "../../app/services/article-archive-filters-form";
import * as ui from "../components";
import { archiveRoute } from "../router";
import { ArchiveArticleRow } from "./archive-article-row";
import { ArchiveFilters } from "./archive-filters";
import { ArchiveNoMatches } from "./archive-no-matches";

export function ArchiveArticles() {
  const t = bg.useTranslations();
  const { articles, filters } = archiveRoute.useLoaderData();
  const search = archiveRoute.useSearch();

  const [more, setMore] = useState<{
    first: ArticleArchiveListResponse;
    pages: ReadonlyArray<ArticleArchiveListResponse>;
  }>({ first: articles, pages: [] });

  const pages = more.first === articles ? [articles, ...more.pages] : [articles];
  const entries = pages.flatMap((page) => page.data.entries);
  const next = pages.at(-1)?.data.next ?? null;

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/articles/archive", {
        method: "QUERY",
        credentials: "include",
        body: JSON.stringify({ ...filters, before: next }),
      }),
    onSuccess: async (response) => {
      const page: ArticleArchiveListResponse = await response.json();

      setMore({ first: articles, pages: [...pages.slice(1), page] });
    },
  });

  if (entries.length === 0 && ArticleArchiveFiltersForm.Form.isDefault(search)) return null;

  return (
    <div data-stack="y" {...ui.Gap.block}>
      <ArchiveFilters count={entries.length} />

      <ArchiveNoMatches />

      {entries.length > 0 && (
        <ul data-bct="alpha-subtle" data-bst="solid" data-bwt="hairline" data-stack="y">
          {entries.map((article) => (
            <ArchiveArticleRow key={article.id} {...article} />
          ))}
        </ul>
      )}

      {next && (
        <button
          aria-busy={mutation.isLoading}
          className="c-button"
          data-self="center"
          data-variant="ghost"
          disabled={mutation.isLoading}
          onClick={() => mutation.mutate()}
          type="button"
        >
          <ChevronsDown data-size="sm" />
          {t("archive.more.cta")}
        </button>
      )}

      {mutation.isError && (
        <output aria-live="assertive" data-fs="xs" data-self="center" data-tone="danger">
          {t("archive.more.error")}
        </output>
      )}
    </div>
  );
}
