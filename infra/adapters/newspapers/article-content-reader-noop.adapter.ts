import type * as Newspapers from "+newspapers";
import type * as ArticlesVO from "+articles/value-objects";

export class ArticleContentReaderNoopAdapter implements Newspapers.Ports.ArticleContentReaderPort {
  async read(_url: ArticlesVO.ArticleUrlValueType): Promise<Newspapers.Ports.ReadableArticle | null> {
    return null;
  }
}
