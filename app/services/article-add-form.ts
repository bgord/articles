import { ArticleUrlMax } from "../../modules/articles/value-objects/article-url.validation";

export const Form = {
  url: { pattern: { max: ArticleUrlMax }, field: { name: "articleUrl" } },
};
