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
  default: { sort: undefined },
  isDefault: (search: { sort?: SourceListSortEnum }): boolean => search.sort === Form.default.sort,
  validate: (value: Record<string, unknown>): { sort?: SourceListSortEnum } => ({
    sort: Object.values<unknown>(SourceListSortEnum).includes(value["sort"])
      ? (value["sort"] as SourceListSortEnum)
      : Form.default.sort,
  }),
};
