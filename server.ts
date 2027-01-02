import * as bg from "@bgord/bun";
import { Hono } from "hono";
import { HTTP } from "+app";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import type * as infra from "+infra";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import * as Sources from "+sources";
import type { BootstrapType } from "+infra/bootstrap";
import { host, localhost } from "+infra/config";

export function createServer({ Env, Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  const WeakETagExtractor = new bg.WeakETagExtractorHonoMiddleware({
    strategy: new bg.WeakETagExtractorHeaderStrategy(),
  });
  const CacheRepository = new bg.CacheRepositoryInMemoryAdapter({ type: "infinite" }, deps);
  const CacheResolver = new bg.CacheResolverReadThroughStrategy({ CacheRepository });

  const redactor = new bg.RedactorErrorStackHide();

  const origin = [localhost, host];

  const server = new Hono<infra.Config>()
    .basePath("/api")
    .use(
      ...bg.SetupHono.essentials(
        {
          csrf: { origin },
          cors: { origin },
          httpLogger: {
            skip: [
              "/api/translations",
              "/api/auth/get-session",
              new URLPattern({ pathname: "/api/auth/reset-password/:token" }),
              new URLPattern({ pathname: "/api/sources/:sourceId/icon" }),
            ],
          },
          I18n: { languages, strategies: [new bg.LanguageDetectorCookieStrategy("language")] },
        },
        { ...Adapters.System, ...Tools, CacheResolver },
      ),
      WeakETagExtractor.handle(),
    )
    .use(Tools.ShieldSecurity.handle());

  // Probes =================
  server.get("/liveness", ...new bg.LivenessHonoHandler().handle());
  server.get(
    "/readiness",
    Tools.ShieldRateLimit.handle(),
    Tools.ShieldTimeout.handle(),
    ...new bg.ReadinessHonoHandler({ prerequisites: Tools.Prerequisites.readiness, redactor }).handle(),
  );
  server.get(
    "/healthcheck",
    Tools.ShieldBasicAuth.handle(),
    Tools.ShieldRateLimit.handle(),
    Tools.ShieldTimeout.handle(),
    ...new bg.HealthcheckHonoHandler(
      {
        Env: Env.type,
        prerequisites: [...Tools.Prerequisites.healthcheck, ...Tools.Prerequisites.runtime],
        redactor,
      },
      {
        ...Adapters.System,
        ...Tools,
        LoggerStatsProvider: Adapters.System.Logger,
        RuntimeStatsProvider: new bg.RuntimeStatsProviderSystemAdapter(Adapters.System),
      },
    ).handle(),
  );
  // =============================

  //Translations =================
  server.get("/translations", ...new bg.TranslationsHonoHandler(languages, Tools).handle());
  // =============================

  //Preferences =================
  server.post(
    "/preferences/user-language/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(bg.Preferences.HTTP.UpdateUserLanguage(deps)),
  );
  server.get(
    "/preferences/weekly-summary/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.GetPreference(Preferences.VO.WeeklySummaryPreference, Adapters.Preferences),
    ),
  );
  server.post(
    "/preferences/weekly-summary/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.UpdatePreference(Preferences.VO.WeeklySummaryPreference, deps),
    ),
  );
  server.get(
    "/preferences/newspaper-delivery-email/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.GetPreference(
        Preferences.VO.NewspaperDeliveryEmailPreference,
        Adapters.Preferences,
      ),
    ),
  );
  server.post(
    "/preferences/newspaper-delivery-email/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.UpdatePreference(Preferences.VO.NewspaperDeliveryEmailPreference, deps),
    ),
  );
  // =============================

  // Articles ====================
  const OwnedArticleFacts = new Articles.Services.OwnedArticleFacts(Adapters.Articles);
  const ArticleAssessmentsReader = new Assessments.Services.ArticleAssessmentsReader(Adapters.Assessments);
  const SourceRareReader = new Sources.Services.SourceRareReader(Adapters.Sources);

  const articles = new Hono<infra.Config>()
    .use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify)
    .patch(
      "/:articleId/read",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleRead(deps)),
    )
    .query(
      "/archive",
      HTTP.TypedEndpointHonoAdapter.adapt(
        HTTP.Articles.ArticleListArchive({
          ...Adapters.Articles,
          ArticleAssessmentsReaderOHQ: ArticleAssessmentsReader,
        }),
      ),
    )
    .query(
      "/unread",
      HTTP.TypedEndpointHonoAdapter.adapt(
        HTTP.Articles.ArticleListUnread({
          ...Adapters.Articles,
          ArticleAssessmentsReaderOHQ: ArticleAssessmentsReader,
          SourceRareReaderOHQ: SourceRareReader,
          NewspaperDeliveryEmailOHQ: Adapters.Preferences.NewspaperDeliveryEmailOHQ,
        }),
      ),
    )
    .post(
      "/add",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleAdd(deps)),
    )
    .post(
      "/:articleId/open",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleOpen(deps)),
    )
    .patch(
      "/:articleId/dismiss",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleDismiss(deps)),
    )
    .patch(
      "/:articleId/restore",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleRestore(deps)),
    )
    .post(
      "/:articleId/favorite/add",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleFavoriteAdd(deps)),
    )
    .post(
      "/:articleId/favorite/remove",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleFavoriteRemove(deps)),
    )
    .get(
      "/title-blacklist",
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleTitleBlacklistList(Adapters.Articles)),
    )
    .post(
      "/title-blacklist/add",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleTitleBlacklistTokenAdd(deps)),
    )
    .post(
      "/title-blacklist/remove",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleTitleBlacklistTokenRemove(deps)),
    )
    .get(
      "/host-blacklist",
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleHostBlacklistList(Adapters.Articles)),
    )
    .post(
      "/host-blacklist/add",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleHostBlacklistHostAdd(deps)),
    )
    .post(
      "/host-blacklist/remove",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Articles.ArticleHostBlacklistHostRemove(deps)),
    );
  // =============================

  // Sources =====================
  const sources = new Hono<infra.Config>()
    .use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify)
    .post(
      "/add",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Sources.SourceAdd(deps)),
    )
    .get("/", HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Sources.SourceList(Adapters.Sources)))
    .query(
      "/:sourceId",
      HTTP.TypedEndpointHonoAdapter.adapt(
        HTTP.Sources.SourceGet({
          ...Adapters.Sources,
          ArticleAssessmentsReaderOHQ: ArticleAssessmentsReader,
        }),
      ),
    )
    .patch(
      "/:sourceId/remove",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Sources.SourceRemove(deps)),
    );

  sources.get("/:sourceId/icon", bg.EndpointHonoAdapter.adapt(HTTP.Sources.SourceIconGet(Adapters.Sources)));
  // =============================

  // Newspapers ==================
  const newspapers = new Hono<infra.Config>()
    .use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify)
    .post(
      "/send",
      Tools.ShieldCaptcha.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Newspapers.NewspaperSend(deps)),
    );

  newspapers.get(
    "/file",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Newspapers.NewspaperDownload({
        ...deps,
        OwnedArticleFactsOHQ: OwnedArticleFacts,
        GetNewspaperArticlesQuery: Adapters.Newspapers.GetNewspaperArticlesQuery,
        ArticleContentReader: Adapters.Newspapers.ArticleContentReader,
      }),
    ),
  );
  // =============================

  // Statistics ==================
  const statistics = new Hono<infra.Config>()
    .use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify)
    .get("/", HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Statistics.StatisticsGet(Adapters.Statistics)))
    .post(
      "/app-open",
      Tools.ShieldRateLimit.handle(),
      HTTP.TypedEndpointHonoAdapter.adapt(HTTP.Statistics.StatisticsAppOpen(deps)),
    );
  // =============================

  // API =========================
  // Hono accumulates route types only through chaining
  const api = server
    .route("/articles", articles)
    .route("/sources", sources)
    .route("/newspapers", newspapers)
    .route("/statistics", statistics);
  // =============================

  // Auth ========================
  server.on(["POST", "GET"], "/auth/*", async (c) => {
    const response = await Tools.Auth.config.handler(c.req.raw);

    if (
      c.req.method === "POST" &&
      c.req.path === "/api/auth/sign-out" &&
      [200, 302].includes(response.status)
    ) {
      return c.redirect("/public/login.html");
    }

    return response;
  });
  // =============================

  server.onError(HTTP.ErrorHandler.handle(Adapters.System));

  return api;
}

export type Api = HTTP.ApiContract<ReturnType<typeof createServer>>;
