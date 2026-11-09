import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Auth from "+auth";

export const AppOpenStream = {
  of: (userId: Auth.VO.UserIdType) => v.parse(bg.EventStream, `app_open_${userId}`),
};
