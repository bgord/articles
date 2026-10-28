import * as Articles from "+articles";
import * as Sources from "+sources";

type RssSource = {
  id: Sources.VO.SourceIdType;
  url: Sources.VO.SourceUrlType;
  status: Sources.VO.SourceStatusEnum;
};

export class ArticleListSourceMapper {
  static from(rssSource: RssSource | null): Articles.Queries.ArticleListSource {
    if (!rssSource) return { type: Articles.VO.ArticleSourceTypeEnum.web };

    return {
      type: Articles.VO.ArticleSourceTypeEnum.rss,
      sourceId: rssSource.id,
      url: Sources.Services.SourceUrlParts.from(rssSource.url),
      status: rssSource.status,
    };
  }
}
