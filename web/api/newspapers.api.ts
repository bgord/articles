import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import { api } from "./client";

export class Newspapers {
  static async send(articleIds: Array<ArticleIdType>) {
    return api.newspapers.send.$post({ json: { articleIds } });
  }
}
