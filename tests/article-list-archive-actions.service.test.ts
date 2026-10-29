import { describe, expect, test } from "bun:test";
import * as tools from "@bgord/tools";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleListArchiveActions", () => {
  test("read", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.read,
      unreadUrlCount: tools.Int.nonNegative(0),
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionAvailable });
  });

  test("dismissed", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.dismissed,
      unreadUrlCount: tools.Int.nonNegative(0),
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionAvailable });
  });

  test("delivered", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.delivered,
      unreadUrlCount: tools.Int.nonNegative(0),
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionUnavailable });
  });

  test("unread duplicate", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.read,
      unreadUrlCount: tools.Int.nonNegative(1),
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionUnavailable });
  });

  test("unread", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.unread,
      unreadUrlCount: tools.Int.nonNegative(0),
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionUnavailable });
  });
});
