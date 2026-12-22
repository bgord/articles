import * as bg from "@bgord/ui";
import { useLocation } from "@tanstack/react-router";
import { useRef } from "react";
import * as ArticleArchiveFiltersForm from "../../app/services/article-archive-filters-form";
import type { ArticleArchiveStatusType } from "../../modules/articles/value-objects/article-archive-status";
import { ArticleArchiveStatusOptions } from "../../modules/articles/value-objects/article-archive-status.validation";
import * as ui from "../components";
import { Star } from "../icons";
import { archiveRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArchiveFilters() {
  const t = bg.useTranslations();
  const navigate = archiveRoute.useNavigate();
  const search = archiveRoute.useSearch();

  const pristine = ArticleArchiveFiltersForm.Form.isDefault(search);

  const query = useLocation({ select: (location) => location.search.query });

  const searchInput = useRef<HTMLInputElement>(null);

  bg.useShortcuts({
    [ShortcutDefinitions.FocusArchiveSearch.trigger]: (event) => {
      event.preventDefault();
      searchInput.current?.focus();
    },
  });

  return (
    <search data-cross="center" data-stack="x" data-wrap="wrap" {...ui.Gap.cluster}>
      <ui.SearchInput
        aria-label={t("archive.search.label")}
        name={ArticleArchiveFiltersForm.Form.query.field.name}
        onChange={(event) => {
          const value = event.currentTarget.value || undefined;

          void navigate({
            replace: true,
            resetScroll: false,
            search: (prev) => ({ ...prev, query: value }),
            to: "/archive",
          });
        }}
        placeholder={t("archive.search.placeholder")}
        ref={searchInput}
        value={query ?? ""}
      />

      <div data-cross="center" data-grow="1" data-md-width="100%" data-stack="x" {...ui.Gap.cluster}>
        <ui.Select
          aria-label={t("archive.status.label")}
          id={ArticleArchiveFiltersForm.Form.status.field.name}
          name={ArticleArchiveFiltersForm.Form.status.field.name}
          onChange={(event) =>
            navigate({
              replace: true,
              resetScroll: false,
              search: {
                ...search,
                status: (event.currentTarget.value as ArticleArchiveStatusType) || undefined,
              },
              to: "/archive",
            })
          }
          value={search.status ?? ""}
          {...bg.Autocomplete.off}
        >
          <option value="">{t("archive.status.all")}</option>

          {ArticleArchiveStatusOptions.map((option) => (
            <option key={option} value={option}>
              {t(`article.status.${option}`)}
            </option>
          ))}
        </ui.Select>

        <ui.IconButton
          aria-label={t("archive.favorite.label")}
          aria-pressed={search.favorite === true}
          name={ArticleArchiveFiltersForm.Form.favorite.field.name}
          onClick={() =>
            navigate({
              replace: true,
              resetScroll: false,
              search: { ...search, favorite: search.favorite ? undefined : true },
              to: "/archive",
            })
          }
          title={t("archive.favorite.label")}
          tone={search.favorite ? "brand" : "neutral"}
        >
          <Star data-size="sm" fill={search.favorite ? "currentColor" : "none"} />
        </ui.IconButton>

        <ui.ClearButton
          disabled={pristine}
          onClick={() => navigate({ replace: true, resetScroll: false, search: {}, to: "/archive" })}
        />
      </div>
    </search>
  );
}
