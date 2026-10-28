import { ArticleHostNotBlacklisted } from "../invariants/article-host-not-blacklisted";
import { ArticleTitleNotBlacklisted } from "../invariants/article-title-not-blacklisted";
import { ArticleUrlIsUnique } from "../invariants/article-url-is-unique";
import { MetatagsScraperError } from "../ports/metatags-scraper";

export const ArticleAddRejections: ReadonlyArray<string> = [
  ArticleUrlIsUnique.message,
  ArticleHostNotBlacklisted.message,
  ArticleTitleNotBlacklisted.message,
  MetatagsScraperError.NotFound,
  MetatagsScraperError.NotHtml,
];
