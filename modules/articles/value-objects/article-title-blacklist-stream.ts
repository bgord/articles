import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Auth from "+auth";

export const ArticleTitleBlacklistStream = {
  of: (userId: Auth.VO.UserIdType) => v.parse(bg.EventStream, `article_title_blacklist_${userId}`),
};
