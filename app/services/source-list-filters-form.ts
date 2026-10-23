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
  default: { sort: undefined, query: undefined },
  isDefault: (search: { sort?: SourceListSortEnum; query?: string }): boolean =>
    search.sort === Form.default.sort && search.query === Form.default.query,
  validate: (value: Record<string, unknown>): { sort?: SourceListSortEnum; query?: string } => ({
    sort: Object.values<unknown>(SourceListSortEnum).includes(value["sort"])
      ? (value["sort"] as SourceListSortEnum)
      : Form.default.sort,
    query: typeof value["query"] === "string" && value["query"] !== "" ? value["query"] : Form.default.query,
  }),
};
