import * as bg from "@bgord/ui";
import { Search, X } from "lucide-react";
import * as ArticleArchiveFiltersForm from "../../app/services/article-archive-filters-form";
import {
  ArticleArchiveStatusOptions,
  type ArticleArchiveStatusType,
} from "../../modules/articles/value-objects/article-archive-status";
import * as ui from "../components";
import { archiveRoute } from "../router";

export function ArchiveFilters() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const navigate = archiveRoute.useNavigate();
  const search = archiveRoute.useSearch();
  const { articles } = archiveRoute.useLoaderData();

  const pristine = ArticleArchiveFiltersForm.Form.isDefault(search);

  return (
    <div data-cross="center" data-stack="x" data-wrap="wrap" role="search" {...ui.Gap.cluster}>
      <div data-md-width="100%" data-position="relative" data-stack="x">
        <Search data-color="neutral-500" data-left="2-5" data-position="absolute" data-size="sm" />

        <input
          aria-label={t("archive.search.label")}
          className="c-input"
          data-md-width="100%"
          data-pl="8"
          name={ArticleArchiveFiltersForm.Form.query.field.name}
          onChange={(event) =>
            navigate({
              replace: true,
              resetScroll: false,
              search: { status: search.status, query: event.currentTarget.value || undefined },
              to: "/archive",
            })
          }
          placeholder={t("archive.search.placeholder")}
          type="search"
          value={search.query ?? ""}
          {...bg.Autocomplete.off}
        />
      </div>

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
                status: (event.currentTarget.value as ArticleArchiveStatusType) || undefined,
                query: search.query,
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
          aria-label={t("app.clear")}
          data-disp={pristine ? "none" : "flex"}
          data-md-disp="flex"
          disabled={pristine}
          onClick={() => navigate({ replace: true, resetScroll: false, search: {}, to: "/archive" })}
          title={t("app.clear")}
        >
          <X data-size="sm" />
        </ui.IconButton>

        <small data-color="neutral-500" data-ml="auto" data-shrink="0">
          {t("archive.count", {
            count: articles.data.entries.length,
            noun: pluralize({
              value: articles.data.entries.length,
              singular: t("archive.noun.singular"),
              plural: t("archive.noun.plural"),
              genitive: t("archive.noun.genitive"),
            }),
          })}
        </small>
      </div>
    </div>
  );
}
