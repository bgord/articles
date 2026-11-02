import type * as Auth from "+auth";
import type { SourceArticleCounts } from "+sources/services/source-quality";
import type * as VO from "+sources/value-objects";

export type SourceHostFacts = {
  host: VO.SourceHostType;
  feedUrl: VO.SourceUrlType | null;
  articles: SourceArticleCounts;
};

export type SourceSuggestionFacts = {
  hosts: ReadonlyArray<SourceHostFacts>;
  followed: ReadonlyArray<VO.SourceUrlType>;
  dismissed: ReadonlySet<VO.SourceHostType>;
};

export interface ListSourceSuggestionFacts {
  execute(userId: Auth.VO.UserIdType): Promise<SourceSuggestionFacts>;
}
