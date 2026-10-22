import type * as ArticlesVO from "+articles/value-objects";
import type * as Newspapers from "+newspapers";

export class ArticleContentReaderNoopAdapter implements Newspapers.Ports.ArticleContentReaderPort {
  async read(_url: ArticlesVO.ArticleUrlValueType): Promise<Newspapers.Services.ReadableArticle | null> {
    return null;
  }
}
