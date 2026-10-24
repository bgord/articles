// fallow-ignore-file circular-dependencies
import * as bg from "@bgord/ui";
import { createRootRouteWithContext, createRoute, notFound, Router, redirect } from "@tanstack/react-router";
import * as v from "valibot";
import * as ArticleArchiveFiltersForm from "../app/services/article-archive-filters-form";
import * as SourceListFiltersForm from "../app/services/source-list-filters-form";
import { ArticleArchiveSearch } from "../modules/articles/value-objects/article-archive-search";
import { Articles, Avatar, I18N, Preferences, Session, Sources, Statistics } from "./api";
import { NotFound } from "./not-found";
import { Archive as ArchivePage } from "./pages/archive";
import { Inbox as InboxPage } from "./pages/inbox";
import { Profile as ProfilePage } from "./pages/profile";
import { Source as SourcePage } from "./pages/source";
import { Sources as SourcesPage } from "./pages/sources";
import { SourceNotFound } from "./sections/source-not-found";
import { Shell } from "./shell";

type RouterContext = { request: Request | null; nonce: string; assetVersion: string };

export const rootRoute = createRootRouteWithContext<RouterContext>()({
  head: ({ match }: { match: { context: RouterContext } }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "color-scheme", content: "dark" },
      { title: "Articles" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Articles" },
    ],
    links: [
      { rel: "apple-touch-icon", href: "/public/apple-touch-icon.png" },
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
    const [session, i18n, avatarEtag] = await Promise.all([
      Session.get(context.request),
      I18N.get(context.request),
      Avatar.getEtag(context.request),
    ]);
    const timeZone = bg.TimeZone.get(context.request);

    /* v8 ignore next */
    if (!(session && i18n)) throw redirect({ href: "/public/login.html", reloadDocument: true });

    return { session, i18n, avatarEtag, timeZone };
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
        title: loaderData?.articles.data.length
          ? `[${loaderData.articles.data.length}] Articles`
          : "Articles",
      },
    ],
  }),
});

export const archiveRoute = createRoute({
  path: "/archive",
  getParentRoute: () => rootRoute,
  component: ArchivePage,
  validateSearch: ArticleArchiveFiltersForm.Form.validate,
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const search = v.safeParse(ArticleArchiveSearch, deps.query);

    const filters = { status: deps.status, search: search.success ? search.output : undefined };

    const [articles, statistics] = await Promise.all([
      Articles.listArchive(context.request, filters),
      Statistics.get(context.request),
    ]);

    return { articles, statistics, filters };
  },
});

export const profileRoute = createRoute({
  path: "/profile",
  getParentRoute: () => rootRoute,
  component: ProfilePage,
  loader: async ({ context }) => {
    const [{ weeklySummary }, { unreadReminder }, { newspaperDeliveryEmail }, titleBlacklist] =
      await Promise.all([
        Preferences.getWeeklySummary(context.request),
        Preferences.getUnreadReminder(context.request),
        Preferences.getNewspaperDeliveryEmail(context.request),
        Articles.listTitleBlacklist(context.request),
      ]);

    return { weeklySummary, unreadReminder, newspaperDeliveryEmail, titleBlacklist };
  },
});

export const sourcesRoute = createRoute({
  path: "/sources",
  getParentRoute: () => rootRoute,
  component: SourcesPage,
  validateSearch: SourceListFiltersForm.Form.validate,
  loader: async ({ context }) => ({ sources: await Sources.list(context.request) }),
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
});

const routeTree = rootRoute.addChildren([inboxRoute, archiveRoute, profileRoute, sourcesRoute, sourceRoute]);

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
