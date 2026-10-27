import {
  ArticleHostMax,
  ArticleHostPattern,
} from "../../modules/articles/value-objects/article-host.validation";

export const Form = {
  host: {
    pattern: { max: ArticleHostMax, regex: ArticleHostPattern },
    field: { name: "articleHostBlacklistHost" },
  },
};
