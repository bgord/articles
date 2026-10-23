// cSpell:ignore epley
import * as bg from "@bgord/bun";
import { Hono } from "hono";
import { HTTP } from "+app";
import type * as infra from "+infra";
import { languages } from "+languages";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";
import { host, localhost } from "+infra/config";

export function createServer({ Env, Adapters, Tools }: BootstrapType) {
  const deps = { ...Adapters.System, ...Tools };

  const WeakETagExtractor = new bg.WeakETagExtractorHonoMiddleware({
    strategy: new bg.WeakETagExtractorHeaderStrategy(),
  });
  const CacheRepository = new bg.CacheRepositoryNodeCacheAdapter({ type: "infinite" });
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
          httpLogger: { skip: ["/api/translations", "/api/profile-avatar/get", "/api/auth/get-session"] },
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
      { Env: Env.type, prerequisites: Tools.Prerequisites.healthcheck, redactor },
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
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.UpdateUserLanguage(deps)),
  );
  server.get(
    "/preferences/weekly-summary/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.GetWeeklySummary(Adapters.Preferences)),
  );
  server.post(
    "/preferences/weekly-summary/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.UpdateWeeklySummary(deps)),
  );
  server.get(
    "/preferences/unread-reminder/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.GetUnreadReminder(Adapters.Preferences)),
  );
  server.post(
    "/preferences/unread-reminder/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.UpdateUnreadReminder(deps)),
  );
  server.get(
    "/preferences/newspaper-delivery-email/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.GetNewspaperDeliveryEmail(Adapters.Preferences)),
  );
  server.post(
    "/preferences/newspaper-delivery-email/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.UpdateNewspaperDeliveryEmail(deps)),
  );
  server.post(
    "/preferences/profile-avatar/update",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    new bg.FileUploaderHonoMiddleware(
      {
        field: "file",
        maxSize: Preferences.VO.ProfileAvatar.MaxSize,
        MimeRegistry: Preferences.VO.ProfileAvatar.MimeRegistry,
      },
      { FileTypeDetector: new bg.FileTypeDetectorMagicBytesStrategy() },
    ).handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.UpdateProfileAvatar(deps)),
  );
  server.get(
    "/profile-avatar/get",
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.GetProfileAvatar(Adapters.System)),
  );
  server.delete(
    "/preferences/profile-avatar",
    Tools.ShieldCaptcha.handle(),
    Tools.Auth.ShieldAuth.attach,
    Tools.Auth.ShieldAuth.verify,
    bg.EndpointHonoAdapter.adapt(HTTP.Preferences.RemoveProfileAvatar(deps)),
  );
  // =============================

  // Articles ====================
  const articles = new Hono<infra.Config>();

  articles.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  articles.get(
    "/unread",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Articles.ArticleListUnread({
        ...Adapters.Articles,
        ListArticleInterestsOHQ: Adapters.Assessments.ListArticleInterestsQuery,
        NewspaperDeliveryEmailOHQ: Adapters.Preferences.GetNewspaperDeliveryEmailQuery,
      }),
    ),
  );
  articles.query(
    "/archive",
    bg.EndpointHonoAdapter.adapt(
      HTTP.Articles.ArticleListArchive({
        ...Adapters.Articles,
        ListArticleInterestsOHQ: Adapters.Assessments.ListArticleInterestsQuery,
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

  server.route("/articles", articles);
  // =============================

  // Sources =====================
  const sources = new Hono<infra.Config>();

  sources.use("*", Tools.Auth.ShieldAuth.attach, Tools.Auth.ShieldAuth.verify);
  sources.get("/", bg.EndpointHonoAdapter.adapt(HTTP.Sources.SourceList(Adapters.Sources)));
  sources.get("/:sourceId", bg.EndpointHonoAdapter.adapt(HTTP.Sources.SourceGet(Adapters.Sources)));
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
  newspapers.get("/", bg.EndpointHonoAdapter.adapt(HTTP.Newspapers.NewspaperList(Adapters.Newspapers)));
  newspapers.post(
    "/send",
    Tools.ShieldCaptcha.handle(),
    bg.EndpointHonoAdapter.adapt(HTTP.Newspapers.NewspaperSend(deps)),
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
