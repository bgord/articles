import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as mocks from "./mocks";

describe("ArticleListArchiveActions", () => {
  test("read", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.read,
      favorite: false,
    });

    expect(actions.calculate()).toEqual({
      restore: mocks.actionAvailable,
      favoriteAdd: mocks.actionAvailable,
      favoriteRemove: mocks.actionUnavailable,
    });
  });

  test("dismissed", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.dismissed,
      favorite: false,
    });

    expect(actions.calculate()).toEqual({
      restore: mocks.actionAvailable,
      favoriteAdd: mocks.actionAvailable,
      favoriteRemove: mocks.actionUnavailable,
    });
  });

  test("delivered", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.delivered,
      favorite: false,
    });

    expect(actions.calculate()).toEqual({
      restore: mocks.actionUnavailable,
      favoriteAdd: mocks.actionAvailable,
      favoriteRemove: mocks.actionUnavailable,
    });
  });

  test("favorite", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.read,
      favorite: true,
    });

    expect(actions.calculate()).toEqual({
      restore: mocks.actionAvailable,
      favoriteAdd: mocks.actionUnavailable,
      favoriteRemove: mocks.actionAvailable,
    });
  });

  test("unread", () => {
    const actions = new Articles.Services.ArticleListArchiveActions({
      status: Articles.VO.ArticleStatusEnum.unread,
      favorite: true,
    });

    expect(actions.calculate()).toEqual({
      restore: mocks.actionUnavailable,
      favoriteAdd: mocks.actionUnavailable,
      favoriteRemove: mocks.actionUnavailable,
    });
  });
});
