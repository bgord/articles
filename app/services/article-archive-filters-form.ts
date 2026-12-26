import * as bg from "@bgord/ui";
import type { ArticleArchiveFavoriteType } from "../../modules/articles/value-objects/article-archive-favorite";
import type { ArticleArchiveSearchType } from "../../modules/articles/value-objects/article-archive-search";
import { ArticleArchiveSearchMin } from "../../modules/articles/value-objects/article-archive-search.validation";
import { ArticleArchiveStatusOptions } from "../../modules/articles/value-objects/article-archive-status.validation";
import { ArticleUrlMax } from "../../modules/articles/value-objects/article-url.validation";

export const Form = {
  status: { field: { name: "status" } },
  favorite: { field: { name: "favorite" } },
  query: {
    field: { name: "query" },
    search: bg.SearchParam.matches<ArticleArchiveSearchType>(
      new RegExp(`^.{${ArticleArchiveSearchMin},${ArticleUrlMax}}$`, "s"),
    ),
  },
  ...bg.SearchParam.form({
    status: bg.SearchParam.oneOf(ArticleArchiveStatusOptions),
    favorite: (value: unknown): ArticleArchiveFavoriteType | undefined => (value === true ? true : undefined),
    query: bg.SearchParam.text(),
  }),
};
