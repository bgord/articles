// cSpell:ignore metatags
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as fixtures from "./fixtures";

export const Metatags: Articles.Ports.MetatagsScraperPort = {
  async scrape(url) {
    const archived = fixtures.reader.archive.find((article) => article.url === url.get());

    if (archived) return { description: v.parse(Articles.VO.ArticleDescription, archived.description) };

    const article = fixtures.procrastinator.inbox.find((article) => article.url === url.get());

    if (!article) return {};

    return {
      title: article.title ? v.parse(Articles.VO.ArticleTitle, article.title) : undefined,
      description: article.description
        ? v.parse(Articles.VO.ArticleDescription, article.description)
        : undefined,
      readingTime: article.readingTime ? tools.Int.positive(article.readingTime) : undefined,
    };
  },
};
