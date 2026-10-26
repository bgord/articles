// cSpell:ignore clickbaits
import { describe, expect, spyOn, test } from "bun:test";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/articles/unread";

describe(`GET ${url}`, async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "GET" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: [mocks.articleUnreadListItem],
      }),
    );
    const interests = spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(
        mocks.articleInterests,
      ),
    );
    const clickbaits = spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(
        mocks.articleClickbaits,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: [mocks.articleUnreadItem],
      actions: { newspaperSend: mocks.actionAvailable },
    });
    expect(interests).toHaveBeenCalledWith(mocks.userId, [mocks.articleId]);
    expect(clickbaits).toHaveBeenCalledWith(mocks.userId, [mocks.articleId]);
  });

  test("happy path - without interest", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: [mocks.articleUnreadListItem],
      }),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(
        mocks.articleClickbaits,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: [mocks.articleUnreadItemWithoutInterest],
      actions: { newspaperSend: mocks.actionAvailable },
    });
  });

  test("happy path - without clickbait", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: [mocks.articleUnreadListItem],
      }),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(
        mocks.articleInterests,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: [mocks.articleUnreadItemWithoutClickbait],
      actions: { newspaperSend: mocks.actionAvailable },
    });
  });

  test("happy path - without newspaper delivery email", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: [mocks.articleUnreadListItem],
      }),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(
        mocks.articleInterests,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(
        mocks.articleClickbaits,
      ),
    );
    const email = spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(null),
    );

    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: [mocks.articleUnreadItem],
      actions: { newspaperSend: mocks.actionUnavailable },
    });
    expect(email).toHaveBeenCalledWith(mocks.userId);
  });

  test("happy path - empty", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({ data: [] }));
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "GET" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({ data: [], actions: { newspaperSend: mocks.actionAvailable } });
  });
});
