import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Articles from "+articles";
import * as Preferences from "+preferences";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("ArticleResurfaceJobHandler", async () => {
  const di = await bootstrap();

  const handler = Articles.JobHandlers.ArticleResurfaceJobHandler({
    ...di.Adapters.System,
    ...di.Tools,
    ArticleResurfacingOHQ: di.Adapters.Preferences.ArticleResurfacingOHQ,
    ListArticleResurfaceCandidatesQuery: di.Adapters.Articles.ListArticleResurfaceCandidatesQuery,
    ArticleResurfaceSelection: di.Adapters.Articles.ArticleResurfaceSelection,
  });

  test("preference off", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.ArticleResurfacingOHQ, "get").mockResolvedValue(
        Preferences.VO.ArticleResurfacingOptions.off,
      ),
    );
    using candidates = spyOn(di.Adapters.Articles.ListArticleResurfaceCandidatesQuery, "execute");
    using emit = spyOn(di.Tools.CommandBus, "emit");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericArticleResurfaceJob));

    expect(candidates).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.ArticleResurfacingOHQ, "get").mockResolvedValue(
        Preferences.VO.ArticleResurfacingOptions.on,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleResurfaceCandidatesQuery, "execute").mockResolvedValue([
        mocks.articleResurfaceCandidate2025,
        mocks.articleResurfaceCandidate2024,
        mocks.articleResurfaceCandidate2023,
        mocks.articleResurfaceCandidate2022,
      ]),
    );
    using emit = spyOn(di.Tools.CommandBus, "emit").mockResolvedValue(undefined);

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericArticleResurfaceJob));

    expect(emit.mock.calls.map(([command]) => command)).toEqual([
      expect.objectContaining({
        name: "ARTICLE_RESTORE_COMMAND",
        revision: new tools.Revision(mocks.articleResurfaceCandidate2022.revision),
        payload: { articleId: mocks.articleResurfaceCandidate2022.articleId, requesterId: mocks.userId },
      }),
      expect.objectContaining({
        name: "ARTICLE_RESTORE_COMMAND",
        revision: new tools.Revision(mocks.articleResurfaceCandidate2023.revision),
        payload: { articleId: mocks.articleResurfaceCandidate2023.articleId, requesterId: mocks.userId },
      }),
      expect.objectContaining({
        name: "ARTICLE_RESTORE_COMMAND",
        revision: new tools.Revision(mocks.articleResurfaceCandidate2024.revision),
        payload: { articleId: mocks.articleResurfaceCandidate2024.articleId, requesterId: mocks.userId },
      }),
    ]);
  });

  test("happy path - restore failure", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.ArticleResurfacingOHQ, "get").mockResolvedValue(
        Preferences.VO.ArticleResurfacingOptions.on,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleResurfaceCandidatesQuery, "execute").mockResolvedValue([
        mocks.articleResurfaceCandidate2024,
        mocks.articleResurfaceCandidate2023,
        mocks.articleResurfaceCandidate2022,
      ]),
    );
    using emit = spyOn(di.Tools.CommandBus, "emit")
      .mockRejectedValueOnce(new Error("article.url.is.unique.among.unread"))
      .mockResolvedValue(undefined);

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericArticleResurfaceJob));

    expect(emit).toHaveBeenCalledTimes(3);
  });

  test("happy path - no candidates", async () => {
    using spies = new DisposableStack();
    spies.use(
      spyOn(di.Adapters.Preferences.ArticleResurfacingOHQ, "get").mockResolvedValue(
        Preferences.VO.ArticleResurfacingOptions.on,
      ),
    );
    spies.use(
      spyOn(di.Adapters.Articles.ListArticleResurfaceCandidatesQuery, "execute").mockResolvedValue([]),
    );
    using emit = spyOn(di.Tools.CommandBus, "emit");

    await bg.CorrelationStorage.run(mocks.correlationId, () => handler(mocks.GenericArticleResurfaceJob));

    expect(emit).not.toHaveBeenCalled();
  });
});
