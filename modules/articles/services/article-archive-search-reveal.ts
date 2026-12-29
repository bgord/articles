import * as VO from "+articles/value-objects";
import { ArticleArchiveSearchWords } from "./article-archive-search-words";

type ArticleArchiveSearchRevealFacts = {
  title: VO.ArticleTitleType | null;
  description: VO.ArticleDescriptionType | null;
  url: VO.ArticleUrl;
};

export class ArticleArchiveSearchReveal {
  static from(
    facts: ArticleArchiveSearchRevealFacts,
    search?: VO.ArticleArchiveSearchType,
  ): VO.ArticleArchiveSearchRevealEnum | null {
    if (!search) return null;

    const words = ArticleArchiveSearchWords.from(search);
    const url = facts.url.get().toLowerCase();
    const description = facts.description?.toLowerCase() ?? "";
    // The row shows the url in place of a missing title
    const heading = facts.title?.toLowerCase() ?? url;

    const hidden = words.filter((word) => !heading.includes(word));

    if (
      words.every((word) => description.includes(word)) ||
      hidden.some((word) => description.includes(word))
    )
      return VO.ArticleArchiveSearchRevealEnum.description;

    if (hidden.some((word) => url.includes(word))) return VO.ArticleArchiveSearchRevealEnum.url;

    return null;
  }
}
