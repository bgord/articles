import * as bg from "@bgord/bun";
import { Hono } from "hono";
import { HTTP } from "+app";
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

  const redactor = new bg.RedactorMask(bg.RedactorMask.DEFAULT_KEYS);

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
    "/preferences/unread-reminder/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.GetPreference(Preferences.VO.UnreadReminderPreference, Adapters.Preferences),
    ),
  );
  server.post(
    "/preferences/unread-reminder/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.UpdatePreference(Preferences.VO.UnreadReminderPreference, deps),
    ),
  );
  server.get(
    "/preferences/article-resurfacing/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.GetPreference(Preferences.VO.ArticleResurfacingPreference, Adapters.Preferences),
    ),
  );
  server.post(
    "/preferences/article-resurfacing/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(
      bg.Preferences.HTTP.UpdatePreference(Preferences.VO.ArticleResurfacingPreference, deps),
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
  const articles = new Hono<infra.Config>();
  const ArticleAssessmentsReader = new Assessments.Services.ArticleAssessmentsReader(Adapters.Assessments);
  const SourceRareReader = new Sources.Services.SourceRareReader(Adapters.Sources);

  articles.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  articles.query(
    "/unread",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Articles.ArticleListUnread({
        ...Adapters.Articles,
        ArticleAssessmentsReaderOHQ: ArticleAssessmentsReader,
        SourceRareReaderOHQ: SourceRareReader,
        NewspaperDeliveryEmailOHQ: Adapters.Preferences.NewspaperDeliveryEmailOHQ,
      }),
    ),
  );
  articles.query(
    "/archive",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Articles.ArticleListArchive({
        ...Adapters.Articles,
        ArticleAssessmentsReaderOHQ: ArticleAssessmentsReader,
      }),
    ),
  );
  articles.post(
    "/add",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleAdd(deps)),
  );
  articles.post(
    "/:articleId/open",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleOpen(deps)),
  );
  articles.patch(
    "/:articleId/read",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleRead(deps)),
  );
  articles.patch(
    "/:articleId/dismiss",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleDismiss(deps)),
  );
  articles.patch(
    "/:articleId/restore",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleRestore(deps)),
  );
  articles.post(
    "/:articleId/favorite/add",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleFavoriteAdd(deps)),
  );
  articles.post(
    "/:articleId/favorite/remove",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleFavoriteRemove(deps)),
  );
  articles.get(
    "/title-blacklist",
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleTitleBlacklistList(Adapters.Articles)),
  );
  articles.post(
    "/title-blacklist/add",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleTitleBlacklistTokenAdd(deps)),
  );
  articles.post(
    "/title-blacklist/remove",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleTitleBlacklistTokenRemove(deps)),
  );
  articles.get(
    "/host-blacklist",
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleHostBlacklistList(Adapters.Articles)),
  );
  articles.post(
    "/host-blacklist/add",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleHostBlacklistHostAdd(deps)),
  );
  articles.post(
    "/host-blacklist/remove",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Articles.ArticleHostBlacklistHostRemove(deps)),
  );

  server.route("/articles", articles);
  // =============================

  // Sources =====================
  const sources = new Hono<infra.Config>();

  sources.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  sources.get("/", bg.EndpointHonoAdapter.adapt(HTTP.Sources.SourceList(Adapters.Sources)));
  sources.query(
    "/:sourceId",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Sources.SourceGet({ ...Adapters.Sources, ArticleAssessmentsReaderOHQ: ArticleAssessmentsReader }),
    ),
  );
  sources.get("/:sourceId/icon", bg.EndpointHonoAdapter.adapt(HTTP.Sources.SourceIconGet(Adapters.Sources)));
  sources.post(
    "/add",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Sources.SourceAdd(deps)),
  );
  sources.patch(
    "/:sourceId/remove",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Sources.SourceRemove(deps)),
  );

  server.route("/sources", sources);
  // =============================

  // Newspapers ==================
  const newspapers = new Hono<infra.Config>();

  newspapers.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  newspapers.post(
    "/send",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Newspapers.NewspaperSend(deps)),
  );
  newspapers.get(
    "/file",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Newspapers.NewspaperDownload({
        ...deps,
        GetArticleFactsOHQ: Adapters.Articles.GetArticleFactsQuery,
        GetNewspaperArticlesQuery: Adapters.Newspapers.GetNewspaperArticlesQuery,
        ArticleContentReader: Adapters.Newspapers.ArticleContentReader,
      }),
    ),
  );

  server.route("/newspapers", newspapers);
  // =============================

  // Statistics ==================
  server.get(
    "/statistics",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Statistics.StatisticsGet(Adapters.Statistics)),
  );
  server.post(
    "/statistics/app-open",
    Tools.ShieldRateLimit.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Statistics.StatisticsAppOpen(deps)),
  );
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

  return server;
}
