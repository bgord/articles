import * as Articles from "+articles";
import * as Sources from "+sources";
import type * as SourcesVO from "+sources/value-objects";

type RssSource = { id: SourcesVO.SourceIdType; url: SourcesVO.SourceUrlType } | null;

export function toArticleListSource(rssSource: RssSource): Articles.Queries.ArticleListSource {
  return rssSource
    ? {
        type: Articles.VO.ArticleSourceTypeEnum.rss,
        sourceId: rssSource.id,
        url: Sources.Services.SourceUrlParts.from(rssSource.url),
      }
    : { type: Articles.VO.ArticleSourceTypeEnum.web };
}
