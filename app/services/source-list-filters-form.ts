import * as bg from "@bgord/ui";

export enum SourceListSortEnum {
  quality_lowest = "quality_lowest",
  quality_highest = "quality_highest",
  activity_highest = "activity_highest",
  activity_lowest = "activity_lowest",
  name_a_z = "name_a_z",
  name_z_a = "name_z_a",
}

export const Form = {
  sort: { field: { name: "sort" } },
  query: { field: { name: "query" } },
  ...bg.SearchParam.form({
    sort: bg.SearchParam.oneOf(Object.values(SourceListSortEnum)),
    query: bg.SearchParam.text(),
  }),
};
