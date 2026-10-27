// cSpell:ignore youtu
import * as VO from "+articles/value-objects";

export class ArticleKind {
  static from(url: VO.ArticleUrlValueType): VO.ArticleKindEnum {
    const { hostname, pathname } = new URL(url);
    const host = hostname.replace(/^www\./, "");

    if (host === "youtu.be") return VO.ArticleKindEnum.video;

    if (host === "youtube.com" && /^\/(watch$|shorts\/|live\/)/.test(pathname))
      return VO.ArticleKindEnum.video;

    return VO.ArticleKindEnum.article;
  }
}
