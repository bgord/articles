import * as bg from "@bgord/ui";
import { Search, X } from "lucide-react";
import * as SourceListFiltersForm from "../../app/services/source-list-filters-form";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";
import { sourcesRoute } from "../router";

export function SourceListFilters(props: { matching: ReadonlyArray<SourceListItem> }) {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const navigate = sourcesRoute.useNavigate();
  const search = sourcesRoute.useSearch();

  const pristine = SourceListFiltersForm.Form.isDefault(search);

  return (
    <div data-cross="center" data-stack="x" data-wrap="wrap" role="search" {...ui.Gap.cluster}>
      <div data-md-width="100%" data-position="relative" data-stack="x">
        <Search data-color="neutral-500" data-left="2-5" data-position="absolute" data-size="sm" />

        <input
          aria-label={t("source.list.search.label")}
          className="c-input"
          data-md-width="100%"
          data-pl="8"
          name={SourceListFiltersForm.Form.query.field.name}
          onChange={(event) =>
            navigate({
              replace: true,
              resetScroll: false,
              search: { sort: search.sort, query: event.currentTarget.value || undefined },
              to: "/sources",
            })
          }
          placeholder={t("source.list.search.placeholder")}
          type="search"
          value={search.query ?? ""}
          {...bg.Autocomplete.off}
        />
      </div>

      <div data-cross="center" data-grow="1" data-md-width="100%" data-stack="x" {...ui.Gap.cluster}>
        <ui.Select
          aria-label={t("source.list.sort.label")}
          id={SourceListFiltersForm.Form.sort.field.name}
          name={SourceListFiltersForm.Form.sort.field.name}
          onChange={(event) =>
            navigate({
              replace: true,
              resetScroll: false,
              search: {
                sort:
                  event.currentTarget.value === SourceListFiltersForm.SourceListSortEnum.quality_lowest
                    ? undefined
                    : (event.currentTarget.value as SourceListFiltersForm.SourceListSortEnum),
                query: search.query,
              },
              to: "/sources",
            })
          }
          value={search.sort ?? SourceListFiltersForm.SourceListSortEnum.quality_lowest}
          {...bg.Autocomplete.off}
        >
          {Object.values(SourceListFiltersForm.SourceListSortEnum).map((option) => (
            <option key={option} value={option}>
              {t(`source.list.sort.${option}`)}
            </option>
          ))}
        </ui.Select>

        <ui.IconButton
          aria-label={t("app.clear")}
          data-disp={pristine ? "none" : "flex"}
          data-md-disp="flex"
          disabled={pristine}
          onClick={() => navigate({ replace: true, resetScroll: false, search: {}, to: "/sources" })}
          title={t("app.clear")}
        >
          <X data-size="sm" />
        </ui.IconButton>

        <small data-color="neutral-500" data-ml="auto" data-shrink="0">
          {t("source.list.count", {
            count: props.matching.length,
            noun: pluralize({
              value: props.matching.length,
              singular: t("source.list.noun.singular"),
              plural: t("source.list.noun.plural"),
              genitive: t("source.list.noun.genitive"),
            }),
          })}
        </small>
      </div>
    </div>
  );
}
