import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+articles/value-objects";

export type ArticleHostCounts = {
  sourceId: bg.UUIDType | null;
  host: VO.ArticleHostType;
  total: tools.IntegerNonNegativeType;
  unread: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
};

export interface ListArticleHostCounts {
  execute(userId: Auth.VO.UserIdType): Promise<Array<ArticleHostCounts>>;
}
