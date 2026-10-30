import * as Articles from "+articles";
import * as Sources from "+sources";

export type ArticleListSource =
  | { type: Articles.VO.ArticleSourceTypeEnum.web }
  | {
      type: Articles.VO.ArticleSourceTypeEnum.rss;
      sourceId: Sources.VO.SourceIdType;
      url: Sources.Services.SourceUrlPartsType;
      title: Sources.VO.SourceTitleType | null;
      status: Sources.VO.SourceStatusEnum;
    };

type RssSource = {
  id: Sources.VO.SourceIdType;
  url: Sources.VO.SourceUrlType;
  title: Sources.VO.SourceTitleType | null;
  status: Sources.VO.SourceStatusEnum;
};

export class ArticleListSourceMapper {
  static from(rssSource: RssSource | null): ArticleListSource {
    if (!rssSource) return { type: Articles.VO.ArticleSourceTypeEnum.web };

    return {
      type: Articles.VO.ArticleSourceTypeEnum.rss,
      sourceId: rssSource.id,
      url: Sources.Services.SourceUrlParts.from(rssSource.url),
      title: rssSource.title,
      status: rssSource.status,
    };
  }
}
