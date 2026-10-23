import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleListArchiveActions", () => {
  test("read", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.read,
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionUnavailable });
  });

  test("dismissed", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.dismissed,
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionAvailable });
  });

  test("delivered", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.delivered,
    });

    expect(actions.calculate()).toEqual({ restore: mocks.actionUnavailable });
  });
});
