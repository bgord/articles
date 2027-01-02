import type { ArticleIdType } from "../../modules/articles/value-objects/article-id";
import type { ArticleOpenTargetOptions } from "../../modules/articles/value-objects/article-open-target-options";
import { api } from "../api";

// Outlives the page and never gets in the way of reading the article
export function recordArticleOpen(articleId: ArticleIdType, target: ArticleOpenTargetOptions): void {
  api
    .post("/articles/:articleId/open", { params: { articleId }, body: { target }, keepalive: true })
    .catch(() => {});
}
