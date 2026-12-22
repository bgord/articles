import * as VO from "+articles/value-objects";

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

    const query = search.toLowerCase();

    if (facts.description?.toLowerCase().includes(query))
      return VO.ArticleArchiveSearchRevealEnum.description;

    if (!facts.title || facts.title.toLowerCase().includes(query)) return null;

    if (facts.url.get().toLowerCase().includes(query)) return VO.ArticleArchiveSearchRevealEnum.url;

    return null;
  }
}
