import type * as tools from "@bgord/tools";
import type * as ArticlesVO from "+articles/value-objects";
import type { ArticleContentReaderPort } from "../ports/article-content-reader";
import type { NewspaperArticle } from "../queries/newspaper-article";
import { NewspaperFile, type NewspaperFileArticle } from "./newspaper-file";

type Dependencies = { ArticleContentReader: ArticleContentReaderPort };

export type NewspaperComposition = {
  file: NewspaperFile;
  articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>;
  skippedArticleIds: ReadonlyArray<ArticlesVO.ArticleIdType>;
};

export class NewspaperComposer {
  constructor(private readonly deps: Dependencies) {}

  async compose(
    articles: ReadonlyArray<NewspaperArticle>,
    scheduledAt: tools.Timestamp,
  ): Promise<NewspaperComposition> {
    const entries: Array<NewspaperFileArticle> = [];

    const articleIds: Array<ArticlesVO.ArticleIdType> = [];
    const skippedArticleIds: Array<ArticlesVO.ArticleIdType> = [];

    for (const article of articles) {
      const content = await this.deps.ArticleContentReader.read(article.url);

      if (!content) {
        skippedArticleIds.push(article.articleId);
        continue;
      }

      entries.push({ content, url: article.url, readingTime: article.readingTime });
      articleIds.push(article.articleId);
    }

    return { file: new NewspaperFile(entries, scheduledAt), articleIds, skippedArticleIds };
  }
}
