import type * as tools from "@bgord/tools";
import type * as Auth from "+auth";
import type * as VO from "+newspapers/value-objects";
import type { NewspaperArticle } from "./newspaper-article";

export type NewspaperToSend = {
  userId: Auth.VO.UserIdType;
  createdAt: tools.TimestampValueType;
  articles: ReadonlyArray<NewspaperArticle>;
};

export interface GetNewspaperToSend {
  execute(newspaperId: VO.NewspaperIdType): Promise<NewspaperToSend | null>;
}
