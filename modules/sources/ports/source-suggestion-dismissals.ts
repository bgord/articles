import type * as Auth from "+auth";
import type * as VO from "+sources/value-objects";

export interface SourceSuggestionDismissalsPort {
  dismiss(userId: Auth.VO.UserIdType, host: VO.SourceHostType): Promise<void>;
}
