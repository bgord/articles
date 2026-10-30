import type * as tools from "@bgord/tools";
import type * as ArticlesVO from "+articles/value-objects";
import type { ArticleContentReaderPort, ReadableArticle } from "../ports/article-content-reader";
import type { NewspaperToSendArticle } from "../queries/get-newspaper-to-send";
import { NewspaperFile } from "./newspaper-file";

type Dependencies = { ArticleContentReader: ArticleContentReaderPort };

export type NewspaperComposition = {
  file: NewspaperFile;
  articleIds: ReadonlyArray<ArticlesVO.ArticleIdType>;
  skippedArticleIds: ReadonlyArray<ArticlesVO.ArticleIdType>;
};

export class NewspaperComposer {
  constructor(private readonly deps: Dependencies) {}

  async compose(
    articles: ReadonlyArray<NewspaperToSendArticle>,
    scheduledAt: tools.Timestamp,
  ): Promise<NewspaperComposition> {
    const readable: Array<{ article: NewspaperToSendArticle; content: ReadableArticle }> = [];
    const skippedArticleIds: Array<ArticlesVO.ArticleIdType> = [];

    for (const article of articles) {
      const content = await this.deps.ArticleContentReader.read(article.url);

      if (!content) {
        skippedArticleIds.push(article.articleId);
        continue;
      }

      readable.push({ article, content });
    }

    return {
      file: new NewspaperFile(
        readable.map(({ article, content }) => ({ content, readingTime: article.readingTime })),
        scheduledAt,
      ),
      articleIds: readable.map(({ article }) => article.articleId),
      skippedArticleIds,
    };
  }
}
