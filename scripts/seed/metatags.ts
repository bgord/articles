// cSpell:ignore metatags
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Articles from "+articles";
import * as fixtures from "./fixtures";

export const Metatags: Articles.Ports.MetatagsScraperPort = {
  async scrape(url) {
    const archived = fixtures.reader.archive.find((article) => article.url === url.get());

    if (archived)
      return {
        title: archived.title ? v.parse(Articles.VO.ArticleTitle, archived.title) : undefined,
        description: archived.description
          ? v.parse(Articles.VO.ArticleDescription, archived.description)
          : undefined,
        kind: Articles.VO.ArticleKindEnum.article,
      };

    const delivered = fixtures.subscriber.newspapers
      .flatMap((newspaper) => newspaper.articles)
      .find((article) => article.url === url.get());

    if (delivered)
      return {
        title: delivered.title ? v.parse(Articles.VO.ArticleTitle, delivered.title) : undefined,
        kind: Articles.VO.ArticleKindEnum.article,
      };

    const article = fixtures.procrastinator.inbox.find((article) => article.url === url.get());

    if (!article) return { kind: Articles.VO.ArticleKindEnum.article };

    return {
      title: article.title ? v.parse(Articles.VO.ArticleTitle, article.title) : undefined,
      description: article.description
        ? v.parse(Articles.VO.ArticleDescription, article.description)
        : undefined,
      readingTime: article.readingTime ? tools.Int.positive(article.readingTime) : undefined,
      kind: article.kind,
    };
  },
};
