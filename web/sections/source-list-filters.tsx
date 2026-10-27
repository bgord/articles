import * as bg from "@bgord/ui";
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
    <search data-cross="center" data-stack="x" data-wrap="wrap" {...ui.Gap.cluster}>
      <ui.SearchInput
        aria-label={t("source.list.search.label")}
        name={SourceListFiltersForm.Form.query.field.name}
        onChange={(event) =>
          navigate({
            replace: true,
            resetScroll: false,
            search: { ...search, query: event.currentTarget.value || undefined },
            to: "/sources",
          })
        }
        placeholder={t("source.list.search.placeholder")}
        value={search.query ?? ""}
      />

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
                ...search,
                sort:
                  event.currentTarget.value === SourceListFiltersForm.SourceListSortEnum.quality_lowest
                    ? undefined
                    : (event.currentTarget.value as SourceListFiltersForm.SourceListSortEnum),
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

        <ui.ClearButton
          disabled={pristine}
          onClick={() => navigate({ replace: true, resetScroll: false, search: {}, to: "/sources" })}
        />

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
    </search>
  );
}
