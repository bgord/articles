import { ArticleArchiveSearchMin } from "../../modules/articles/value-objects/article-archive-search.validation";
import {
  ArticleArchiveStatusOptions,
  type ArticleArchiveStatusType,
} from "../../modules/articles/value-objects/article-archive-status";

export const Form = {
  status: { field: { name: "status" } },
  query: { pattern: { min: ArticleArchiveSearchMin }, field: { name: "query" } },
  default: { status: undefined, query: undefined },
  isDefault: (search: { status?: ArticleArchiveStatusType; query?: string }): boolean =>
    search.status === Form.default.status && search.query === Form.default.query,
  validate: (value: Record<string, unknown>): { status?: ArticleArchiveStatusType; query?: string } => ({
    status: ArticleArchiveStatusOptions.includes(value["status"] as ArticleArchiveStatusType)
      ? (value["status"] as ArticleArchiveStatusType)
      : Form.default.status,
    query: typeof value["query"] === "string" && value["query"] !== "" ? value["query"] : Form.default.query,
  }),
};
