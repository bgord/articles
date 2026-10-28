import * as bg from "@bgord/ui";
import type { ArticleArchiveSearchType } from "../../modules/articles/value-objects/article-archive-search";
import { ArticleArchiveStatusOptions } from "../../modules/articles/value-objects/article-archive-status.validation";
import { ArticleUrlMax } from "../../modules/articles/value-objects/article-url.validation";

export const Form = {
  status: { field: { name: "status" } },
  query: {
    field: { name: "query" },
    search: bg.SearchParam.matches<ArticleArchiveSearchType>(new RegExp(`^.{3,${ArticleUrlMax}}$`, "s")),
  },
  ...bg.SearchParam.form({
    status: bg.SearchParam.oneOf(ArticleArchiveStatusOptions),
    query: bg.SearchParam.text(),
  }),
};
