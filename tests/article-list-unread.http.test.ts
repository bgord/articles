// cSpell:ignore clickbaits
import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/articles/unread";

describe(`QUERY ${url}`, async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect cursor", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: "abc" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.unread.cursor.invalid");
  });

  test("validation - incorrect cursor createdAt", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: { createdAt: "abc", id: mocks.articleId } }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "timestamp.type");
  });

  test("validation - incorrect cursor id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: { createdAt: mocks.T0.ms, id: "abc" } }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listUnreadArticles = spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: { entries: [mocks.articleUnreadListItem], next: null },
        count: tools.Int.nonNegative(1),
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
    const sourceCadences = spies.use(
      spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: { entries: [mocks.articleUnreadItem], next: null },
      count: 1,
      actions: { newspaperSend: mocks.actionAvailable },
    });
    expect(listUnreadArticles).toHaveBeenCalledWith(mocks.userId, {
      cursor: undefined,
      limit: tools.Int.positive(20),
    });
    expect(interests).toHaveBeenCalledWith(mocks.userId, [mocks.articleId]);
    expect(clickbaits).toHaveBeenCalledWith(mocks.userId, [mocks.articleId]);
    expect(sourceCadences).toHaveBeenCalledWith(mocks.userId, []);
  });

  test("happy path - without interest", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: { entries: [mocks.articleUnreadListItem], next: null },
        count: tools.Int.nonNegative(1),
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
    spies.use(spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(new Map()));
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: { entries: [mocks.articleUnreadItemWithoutInterest], next: null },
      count: 1,
      actions: { newspaperSend: mocks.actionAvailable },
    });
  });

  test("happy path - without clickbait", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: { entries: [mocks.articleUnreadListItem], next: null },
        count: tools.Int.nonNegative(1),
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
    spies.use(spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(new Map()));
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: { entries: [mocks.articleUnreadItemWithoutClickbait], next: null },
      count: 1,
      actions: { newspaperSend: mocks.actionAvailable },
    });
  });

  test("happy path - rare source", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: { entries: [mocks.articleUnreadListItemRss], next: null },
        count: tools.Int.nonNegative(1),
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
    const sourceCadences = spies.use(
      spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(mocks.sourceCadences),
    );
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: { entries: [mocks.articleUnreadItemRareSource], next: null },
      count: 1,
      actions: { newspaperSend: mocks.actionAvailable },
    });
    expect(sourceCadences).toHaveBeenCalledWith(mocks.userId, [mocks.sourceId]);
  });

  test("happy path - without newspaper delivery email", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: { entries: [mocks.articleUnreadListItem], next: null },
        count: tools.Int.nonNegative(1),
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
    spies.use(spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(new Map()));
    const email = spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(null),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: { entries: [mocks.articleUnreadItem], next: null },
      count: 1,
      actions: { newspaperSend: mocks.actionUnavailable },
    });
    expect(email).toHaveBeenCalledWith(mocks.userId);
  });

  test("happy path - cursor", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listUnreadArticles = spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: { entries: [mocks.articleUnreadListItem], next: mocks.articleUnreadCursor },
        count: tools.Int.nonNegative(21),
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
    spies.use(spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(new Map()));
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: mocks.articleUnreadCursor }) },
      mocks.ip,
    );
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: { entries: [mocks.articleUnreadItem], next: mocks.articleUnreadCursor },
      count: 21,
      actions: { newspaperSend: mocks.actionAvailable },
    });
    expect(listUnreadArticles).toHaveBeenCalledWith(mocks.userId, {
      cursor: mocks.articleUnreadCursor,
      limit: tools.Int.positive(20),
    });
  });

  test("happy path - empty", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListUnreadArticlesQuery, "execute").mockResolvedValue({
        data: { entries: [], next: null },
        count: tools.Int.nonNegative(0),
      }),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(spyOn(di.Adapters.Sources.ListSourceCadencesQuery, "execute").mockResolvedValue(new Map()));
    spies.use(
      spyOn(di.Adapters.Preferences.NewspaperDeliveryEmailOHQ, "get").mockResolvedValue(
        mocks.newspaperDeliveryEmail,
      ),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);
    const json = await response.json();

    expect(response.status).toEqual(200);
    expect(json).toEqual({
      data: { entries: [], next: null },
      count: 0,
      actions: { newspaperSend: mocks.actionAvailable },
    });
  });
});
