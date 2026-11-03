// fallow-ignore-file circular-dependencies
import * as bg from "@bgord/ui";
import { createRootRouteWithContext, createRoute, notFound, Router, redirect } from "@tanstack/react-router";
import * as ArticleArchiveFiltersForm from "../app/services/article-archive-filters-form";
import * as SourceListFiltersForm from "../app/services/source-list-filters-form";
import type { ArticleArchivePageConfig } from "../modules/articles/queries/list-archived-articles";
import { Articles, I18N, Newspapers, Preferences, Session, Sources, Statistics } from "./api";
import { NotFound } from "./not-found";
import { Archive as ArchivePage } from "./pages/archive";
import { Inbox as InboxPage } from "./pages/inbox";
import { Newspapers as NewspapersPage } from "./pages/newspapers";
import { Profile as ProfilePage } from "./pages/profile";
import { Source as SourcePage } from "./pages/source";
import { Sources as SourcesPage } from "./pages/sources";
import { SourceNotFound } from "./sections/source-not-found";
import { Shell } from "./shell";

type RouterContext = { request: Request | null; nonce: string; assetVersion: string };

export const rootRoute = createRootRouteWithContext<RouterContext>()({
  head: ({ match }: { match: { context: RouterContext; _notFound?: boolean } }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "color-scheme", content: "dark" },
      { title: match._notFound ? "Not found - Articles" : "Articles" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Articles" },
    ],
    links: [
      { rel: "apple-touch-icon", href: "/public/apple-touch-icon.png" },
      { rel: "manifest", href: "/public/manifest.webmanifest" },
      ...bg.CSS(bg.AssetVersion.url("/public/main.min.css", match.context.assetVersion)),
      ...bg.CSS(bg.AssetVersion.url("/public/custom.css", match.context.assetVersion)),
    ],
    scripts: [
      { children: bg.TimeZone.script },
      bg.JS(bg.AssetVersion.url("/public/entry-client.js", match.context.assetVersion)),
    ],
  }),
  component: Shell,
  staleTime: Number.POSITIVE_INFINITY,
  loader: async ({ context }) => {
    const [session, i18n] = await Promise.all([Session.get(context.request), I18N.get(context.request)]);
    const timeZone = bg.TimeZone.get(context.request);

    /* v8 ignore next */
    if (!(session && i18n)) throw redirect({ href: "/public/login.html", reloadDocument: true });

    return { session, i18n, timeZone };
  },
  notFoundComponent: NotFound,
});

export const inboxRoute = createRoute({
  path: "/",
  getParentRoute: () => rootRoute,
  component: InboxPage,
  loader: async ({ context }) => ({ articles: await Articles.listUnread(context.request) }),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.articles.count
          ? `[${loaderData.articles.count}] Inbox - Articles`
          : "Inbox - Articles",
      },
    ],
  }),
});

export const archiveRoute = createRoute({
  path: "/archive",
  getParentRoute: () => rootRoute,
  component: ArchivePage,
  validateSearch: ArticleArchiveFiltersForm.Form.validate,
  loaderDeps: ({ search }): Pick<ArticleArchivePageConfig, "status" | "favorite" | "search"> => ({
    status: search.status,
    favorite: search.favorite,
    search: ArticleArchiveFiltersForm.Form.query.search(search.query?.trim()),
  }),
  loader: async ({ context, deps }) => {
    const [articles, statistics] = await Promise.all([
      Articles.listArchive(context.request, deps),
      Statistics.get(context.request),
    ]);

    return { articles, statistics, filters: deps };
  },
  head: () => ({ meta: [{ title: "Archive - Articles" }] }),
});

export const newspapersRoute = createRoute({
  path: "/newspapers",
  getParentRoute: () => rootRoute,
  component: NewspapersPage,
  loader: async ({ context }) => ({ newspapers: await Newspapers.list(context.request) }),
  head: () => ({ meta: [{ title: "Newspapers - Articles" }] }),
});

export const profileRoute = createRoute({
  path: "/profile",
  getParentRoute: () => rootRoute,
  component: ProfilePage,
  loader: async ({ context }) => {
    const [
      { weeklySummary },
      { unreadReminder },
      { articleResurfacing },
      { newspaperDeliveryEmail },
      titleBlacklist,
      hostBlacklist,
    ] = await Promise.all([
      Preferences.getWeeklySummary(context.request),
      Preferences.getUnreadReminder(context.request),
      Preferences.getArticleResurfacing(context.request),
      Preferences.getNewspaperDeliveryEmail(context.request),
      Articles.listTitleBlacklist(context.request),
      Articles.listHostBlacklist(context.request),
    ]);

    return {
      weeklySummary,
      unreadReminder,
      articleResurfacing,
      newspaperDeliveryEmail,
      titleBlacklist,
      hostBlacklist,
    };
  },
  head: () => ({ meta: [{ title: "Profile - Articles" }] }),
});

export const sourcesRoute = createRoute({
  path: "/sources",
  getParentRoute: () => rootRoute,
  component: SourcesPage,
  validateSearch: SourceListFiltersForm.Form.validate,
  loader: async ({ context }) => ({ sources: await Sources.list(context.request) }),
  head: () => ({ meta: [{ title: "Sources - Articles" }] }),
});

export const sourceRoute = createRoute({
  path: "/sources/$sourceId",
  getParentRoute: () => rootRoute,
  component: SourcePage,
  notFoundComponent: SourceNotFound,
  loader: async ({ context, params }) => {
    const source = await Sources.get(context.request, params);

    if (!source) throw notFound();

    return { source };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.source.data.title ?? loaderData.source.data.url.host} - Articles`
          : "Not found - Articles",
      },
    ],
  }),
});

const routeTree = rootRoute.addChildren([
  inboxRoute,
  archiveRoute,
  newspapersRoute,
  profileRoute,
  sourcesRoute,
  sourceRoute,
]);

export function createRouter(context: RouterContext) {
  return new Router({
    routeTree,
    context,
    defaultPreload: "intent",
    defaultViewTransition: { types: ({ pathChanged }) => (pathChanged ? [] : false) },
    scrollRestoration: true,
    ssr: { nonce: context.nonce },
    dehydrate: () => ({ assetVersion: context.assetVersion }),
    hydrate: (dehydrated) => {
      context.assetVersion = dehydrated.assetVersion;
    },
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}
