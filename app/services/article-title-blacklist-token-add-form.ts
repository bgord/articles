import {
  ArticleTitleTokenMax,
  ArticleTitleTokenMin,
  ArticleTitleTokenPattern,
} from "../../modules/articles/value-objects/article-title-token.validation";

export const Form = {
  token: {
    pattern: { min: ArticleTitleTokenMin, max: ArticleTitleTokenMax, regex: ArticleTitleTokenPattern },
    field: { name: "articleTitleBlacklistToken" },
  },
};
