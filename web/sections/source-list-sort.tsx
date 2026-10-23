import * as bg from "@bgord/ui";
import { X } from "lucide-react";
import * as SourceListSortForm from "../../app/services/source-list-sort-form";
import * as ui from "../components";
import { sourcesRoute } from "../router";

export function SourceListSort() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const { sources } = sourcesRoute.useLoaderData();
  const navigate = sourcesRoute.useNavigate();
  const search = sourcesRoute.useSearch();

  const pristine = SourceListSortForm.Form.isDefault(search);

  return (
    <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
      <ui.Select
        aria-label={t("source.list.sort.label")}
        id={SourceListSortForm.Form.sort.field.name}
        name={SourceListSortForm.Form.sort.field.name}
        onChange={(event) =>
          navigate({
            replace: true,
            resetScroll: false,
            search: { sort: event.currentTarget.value as SourceListSortForm.SourceListSortEnum },
            to: "/sources",
          })
        }
        value={search.sort ?? SourceListSortForm.SourceListSortEnum.quality_lowest}
        {...bg.Autocomplete.off}
      >
        {Object.values(SourceListSortForm.SourceListSortEnum).map((option) => (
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
          count: sources.data.length,
          noun: pluralize({
            value: sources.data.length,
            singular: t("source.list.noun.singular"),
            plural: t("source.list.noun.plural"),
            genitive: t("source.list.noun.genitive"),
          }),
        })}
      </small>
    </div>
  );
}
