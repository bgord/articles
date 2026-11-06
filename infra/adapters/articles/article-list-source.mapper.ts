import * as Articles from "+articles";
import * as Sources from "+sources";
import { SourceIconPath } from "../sources/source-icon-path";

export type ArticleListSource =
  | { type: Articles.VO.ArticleSourceTypeEnum.web }
  | {
      type: Articles.VO.ArticleSourceTypeEnum.rss;
      sourceId: Sources.VO.SourceIdType;
      url: Sources.Services.SourceUrlPartsType;
      title: Sources.VO.SourceTitleType | null;
      status: Sources.VO.SourceStatusEnum;
      iconUrl: string | null;
    };

type RssSource = {
  id: Sources.VO.SourceIdType;
  url: Sources.VO.SourceUrlType;
  title: Sources.VO.SourceTitleType | null;
  status: Sources.VO.SourceStatusEnum;
  icon: { contentType: string | null } | null;
};

export class ArticleListSourceMapper {
  static readonly RSS_SOURCE = {
    columns: { id: true, url: true, title: true, status: true },
    with: { icon: { columns: { contentType: true } } },
  } as const;

  static from(rssSource: RssSource | null): ArticleListSource {
    if (!rssSource) return { type: Articles.VO.ArticleSourceTypeEnum.web };

    return {
      type: Articles.VO.ArticleSourceTypeEnum.rss,
      sourceId: rssSource.id,
      url: Sources.Services.SourceUrlParts.from(rssSource.url),
      title: rssSource.title,
      status: rssSource.status,
      iconUrl: rssSource.icon?.contentType ? SourceIconPath.of(rssSource.id) : null,
    };
  }
}
