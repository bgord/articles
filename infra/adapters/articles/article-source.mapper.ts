import type * as bg from "@bgord/bun";
import * as Articles from "+articles";

export class ArticleSourceMapper {
  static from(sourceId: bg.UUIDType | null): Articles.VO.ArticleSourceType {
    if (!sourceId) return { type: Articles.VO.ArticleSourceTypeEnum.web };

    return { type: Articles.VO.ArticleSourceTypeEnum.rss, sourceId };
  }
}
