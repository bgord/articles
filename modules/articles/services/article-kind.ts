// cSpell:ignore youtu
import * as VO from "+articles/value-objects";

export class ArticleKind {
  static from(url: VO.ArticleUrl): VO.ArticleKindEnum {
    const host = url.host();
    const { pathname } = new URL(url.get());

    if (host === "youtu.be") return VO.ArticleKindEnum.video;

    if (host === "youtube.com" && /^\/(watch$|shorts\/|live\/)/.test(pathname))
      return VO.ArticleKindEnum.video;

    return VO.ArticleKindEnum.article;
  }
}
