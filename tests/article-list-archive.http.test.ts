// cSpell:ignore clickbaits
import { describe, expect, spyOn, test } from "bun:test";
import * as tools from "@bgord/tools";
import { bootstrap } from "+infra/bootstrap";
import { createServer } from "../server";
import * as mocks from "./mocks";
import * as testcases from "./testcases";

const url = "/api/articles/archive";

describe(`QUERY ${url}`, async () => {
  const di = await bootstrap();
  const server = createServer(di);

  test("validation - AccessDeniedAuthShieldError", async () => {
    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    await testcases.assertAuthResponse(response);
  });

  test("validation - incorrect status", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ status: "unread" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.archive.status.invalid");
  });

  test("validation - incorrect favorite", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ favorite: false }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.archive.favorite.invalid");
  });

  test("validation - incorrect search", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ search: "ca" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.archive.search.invalid");
  });

  test("validation - incorrect cursor", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: "abc" }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "article.archive.cursor.invalid");
  });

  test("validation - incorrect cursor updatedAt", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: { updatedAt: "abc", id: mocks.articleId } }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "timestamp.type");
  });

  test("validation - incorrect cursor id", async () => {
    using _ = spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth);

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: { updatedAt: mocks.T0.ms, id: "abc" } }) },
      mocks.ip,
    );

    await testcases.assertErrorResponse(response, 400, "uuid.type");
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listArchivedArticles = spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue(
        mocks.articleArchiveResponse,
      ),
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

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual(mocks.articleArchiveInterestResponse);
    expect(listArchivedArticles).toHaveBeenCalledWith(mocks.userId, {
      status: undefined,
      favorite: undefined,
      search: undefined,
      cursor: undefined,
      limit: tools.Int.positive(20),
    });
    expect(interests).toHaveBeenCalledWith(mocks.userId, [mocks.articleId]);
    expect(clickbaits).toHaveBeenCalledWith(mocks.userId, [mocks.articleId]);
  });

  test("happy path - without interest", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue(
        mocks.articleArchiveResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(
        mocks.articleClickbaits,
      ),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual(mocks.articleArchiveWithoutInterestResponse);
  });

  test("happy path - without clickbait", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue(
        mocks.articleArchiveResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(
        mocks.articleInterests,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual(mocks.articleArchiveWithoutClickbaitResponse);
  });

  test("happy path - status", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listArchivedArticles = spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue(
        mocks.articleArchiveResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ status: "dismissed" }) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(listArchivedArticles).toHaveBeenCalledWith(mocks.userId, {
      status: "dismissed",
      favorite: undefined,
      search: undefined,
      cursor: undefined,
      limit: tools.Int.positive(20),
    });
  });

  test("happy path - favorite", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listArchivedArticles = spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue(
        mocks.articleArchiveResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ favorite: true }) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(listArchivedArticles).toHaveBeenCalledWith(mocks.userId, {
      status: undefined,
      favorite: true,
      search: undefined,
      cursor: undefined,
      limit: tools.Int.positive(20),
    });
  });

  test("happy path - search", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listArchivedArticles = spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue(
        mocks.articleArchiveResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ search: mocks.articleArchiveSearch }) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(listArchivedArticles).toHaveBeenCalledWith(mocks.userId, {
      status: undefined,
      search: mocks.articleArchiveSearch,
      cursor: undefined,
      limit: tools.Int.positive(20),
    });
  });

  test("happy path - cursor", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    const listArchivedArticles = spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue(
        mocks.articleArchiveResponse,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleInterestsQuery, "execute").mockResolvedValue(new Map()),
    );
    spies.use(
      spyOn(di.Adapters.Assessments.ListArticleClickbaitsQuery, "execute").mockResolvedValue(new Map()),
    );

    const response = await server.request(
      url,
      { method: "QUERY", body: JSON.stringify({ cursor: mocks.articleArchiveCursor }) },
      mocks.ip,
    );

    expect(response.status).toEqual(200);
    expect(listArchivedArticles).toHaveBeenCalledWith(mocks.userId, {
      status: undefined,
      favorite: undefined,
      search: undefined,
      cursor: mocks.articleArchiveCursor,
      limit: tools.Int.positive(20),
    });
  });

  test("happy path - empty", async () => {
    using spies = new DisposableStack();
    spies.use(spyOn(di.Tools.Auth.config.api, "getSession").mockResolvedValue(mocks.auth));
    spies.use(
      spyOn(di.Adapters.Articles.ListArchivedArticlesQuery, "execute").mockResolvedValue({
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

    const response = await server.request(url, { method: "QUERY" }, mocks.ip);

    expect(response.status).toEqual(200);
    expect(await response.json()).toEqual({ data: { entries: [], next: null }, count: 0 });
  });
});
