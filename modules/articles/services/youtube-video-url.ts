// cSpell:ignore youtu
import type * as VO from "+articles/value-objects";

export class YoutubeVideoUrl {
  static matches(url: VO.ArticleUrl): boolean {
    const host = url.host();
    const { pathname } = new URL(url.get());

    if (host === "youtu.be") return true;

    return host === "youtube.com" && /^\/(watch$|shorts\/|live\/)/.test(pathname);
  }
}
