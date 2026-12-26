import type * as tools from "@bgord/tools";
import * as Articles from "+articles";
import { type ArticleListSource, ArticleListSourceMapper } from "./article-list-source.mapper";

type ArticleRow = {
  id: Articles.VO.ArticleIdType;
  url: Articles.VO.ArticleUrlValueType;
  commentsUrl: Articles.VO.ArticleUrlValueType | null;
  title: Articles.VO.ArticleTitleType | null;
  description: Articles.VO.ArticleDescriptionType | null;
  readingTime: tools.IntegerPositiveType | null;
  kind: Articles.VO.ArticleKindEnum;
  revision: tools.RevisionValueType;
  createdAt: tools.TimestampValueType;
  rssSource: Parameters<typeof ArticleListSourceMapper.from>[0];
};

export class ArticleListItemMapper {
  static readonly COLUMNS = {
    id: true,
    url: true,
    commentsUrl: true,
    title: true,
    description: true,
    readingTime: true,
    kind: true,
    revision: true,
    createdAt: true,
  } as const;

  static readonly WITH = { rssSource: ArticleListSourceMapper.RSS_SOURCE } as const;

  static from(row: ArticleRow): Articles.Queries.ArticleListItem<ArticleListSource> {
    const url = Articles.VO.ArticleUrl.fromValue(row.url);

    return {
      id: row.id,
      url: url.parts(),
      open: Articles.Services.ArticleOpenUrls.for(url, row.commentsUrl),
      kind: row.kind,
      title: row.title,
      description: row.description,
      readingTime: row.readingTime,
      source: ArticleListSourceMapper.from(row.rssSource),
      revision: row.revision,
      createdAt: row.createdAt,
    };
  }
}
