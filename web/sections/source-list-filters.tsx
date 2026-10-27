import * as bg from "@bgord/ui";
import { useRef } from "react";
import * as SourceListFiltersForm from "../../app/services/source-list-filters-form";
import * as ui from "../components";
import { sourcesRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function SourceListFilters() {
  const t = bg.useTranslations();
  const navigate = sourcesRoute.useNavigate();
  const search = sourcesRoute.useSearch();

  const pristine = SourceListFiltersForm.Form.isDefault(search);

  const searchInput = useRef<HTMLInputElement>(null);

  bg.useShortcuts({
    [ShortcutDefinitions.FocusSourceSearch.trigger]: (event) => {
      event.preventDefault();
      searchInput.current?.focus();
    },
  });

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
        ref={searchInput}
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
      </div>
    </search>
  );
}
