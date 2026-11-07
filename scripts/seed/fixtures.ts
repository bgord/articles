/* cSpell:disable */
import { ArticleKindEnum } from "../../modules/articles/value-objects/article-kind";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const password = "1234567890";

const icon = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAGklEQVR42mN44OCAFYmISGBFDKMaRjUMXw0ApBvQAfLrebgAAAAASUVORK5CYII=",
  "base64",
);

export const feeds = {
  fresh: {
    url: "https://overreacted.io/rss.xml",
    title: null,
    addedAgo: 2 * DAY,
    newestAgo: 2 * DAY,
    articles: { read: 0, delivered: 0, dismissed: 0, unread: 0 },
    clickbait: { assessed: 0, clickbait: 0 },
    failure: null,
    icon: null,
  },
  silent: {
    url: "https://danluu.com/atom.xml",
    title: null,
    addedAgo: 96 * DAY,
    newestAgo: 60 * DAY,
    articles: { read: 3, delivered: 0, dismissed: 0, unread: 0 },
    clickbait: { assessed: 0, clickbait: 0 },
    failure: { failingAgo: 3 * DAY, error: "timeout.cancellable.exceeded" },
    icon: null,
  },
  sparse: {
    url: "https://jvns.ca/atom.xml",
    title: null,
    addedAgo: 95 * DAY,
    newestAgo: 4 * DAY,
    articles: { read: 1, delivered: 0, dismissed: 0, unread: 0 },
    clickbait: { assessed: 0, clickbait: 0 },
    failure: { failingAgo: 1 * HOUR, error: "timeout.cancellable.exceeded" },
    icon: null,
  },
  longUrl: {
    url: "https://engineering.example-company-with-a-very-long-domain-name.com/blog/category/distributed-systems/feed.xml",
    title: null,
    addedAgo: 97 * DAY,
    newestAgo: 9 * DAY,
    articles: { read: 1, delivered: 0, dismissed: 4, unread: 0 },
    clickbait: { assessed: 0, clickbait: 0 },
    failure: null,
    icon: null,
  },
  alarm: {
    url: "https://www.theverge.com/rss/index.xml",
    title: null,
    addedAgo: 98 * DAY,
    newestAgo: 1 * HOUR,
    articles: { read: 0, delivered: 0, dismissed: 10, unread: 0 },
    clickbait: { assessed: 10, clickbait: 6 },
    failure: null,
    icon: null,
  },
  mixed: {
    url: "https://lobste.rs/rss",
    title: null,
    addedAgo: 99 * DAY,
    newestAgo: 20 * MINUTE,
    articles: { read: 50, delivered: 10, dismissed: 20, unread: 10 },
    clickbait: { assessed: 1, clickbait: 1 },
    failure: null,
    icon,
  },
  healthy: {
    url: "https://simonwillison.net/atom/everything/",
    title: "Simon Willison's Weblog",
    addedAgo: 100 * DAY,
    newestAgo: 3 * HOUR,
    articles: { read: 24, delivered: 0, dismissed: 8, unread: 0 },
    clickbait: { assessed: 0, clickbait: 0 },
    failure: null,
    icon: null,
  },
  backlog: {
    url: "https://martinfowler.com/feed.atom",
    title: null,
    addedAgo: 30 * DAY,
    newestAgo: 1 * HOUR,
    articles: { read: 0, delivered: 0, dismissed: 0, unread: 25 },
    clickbait: { assessed: 0, clickbait: 0 },
    failure: null,
    icon: null,
  },
};

export const empty = { email: "empty@example.com" };

export const emptyMutation = { email: "empty-mutation@example.com" };

export const reader = {
  email: "reader@example.com",
  sources: {
    healthy: { id: "f46fb67a-1ae3-4ab6-970f-9aacc4286fb3", ...feeds.healthy },
    mixed: { id: "7e622376-9dd8-4889-b64e-6ee9aee4f7f1", ...feeds.mixed },
    alarm: { id: "0f064483-12e1-4756-94d7-52c36512792a", ...feeds.alarm },
    longUrl: { id: "c2ae7624-bef6-44ae-b462-4534290e9791", ...feeds.longUrl },
    silent: { id: "79f06c64-f974-4fcb-a7a0-b7d58e84f4d3", ...feeds.silent },
    sparse: { id: "4056939f-ec88-4f81-a5ee-42ef8a8186ba", ...feeds.sparse },
    fresh: { id: "e2c5ed13-f233-4767-8407-0cf1223f3486", ...feeds.fresh },
  },
  titleBlacklist: ["crypto", "webinar", "slop"],
  hostBlacklist: ["nytimes.com", "wsj.com"],
  archive: [
    {
      url: "https://simonwillison.net/posts/2",
      title: null,
      description: "Running a personal search engine on a Raspberry Pi for a year.",
    },
    {
      url: "https://simonwillison.net/posts/3",
      title: "Notes on SQLite query planning",
      description: null,
    },
  ],
};

export const readerMutation = {
  email: "reader-mutation@example.com",
  sources: {
    sparse: { id: "2ce1d927-dd5f-462b-899f-1579dd563270", ...feeds.sparse },
    fresh: { id: "e2929b43-254d-4d87-80ce-6c79a43b42a9", ...feeds.fresh },
  },
  titleBlacklist: ["crypto", "webinar", "slop"],
  hostBlacklist: ["nytimes.com", "wsj.com"],
};

export const readerSourceMutation = {
  email: "reader-source-mutation@example.com",
  sources: {
    sparse: { id: "5b0d8b1c-3f6a-4c52-9d0e-7a1f2c3b4d5e", ...feeds.sparse },
    fresh: { id: "a3f1c9e2-6d47-4b8a-8c15-2e9b7d0f4a61", ...feeds.fresh },
  },
  titleBlacklist: [],
  hostBlacklist: [],
};

export const readerArchiveMutation = {
  email: "reader-archive-mutation@example.com",
  sources: {
    longUrl: { id: "70a4d675-277a-4055-b67a-4f2a49ac5026", ...feeds.longUrl },
  },
  titleBlacklist: [],
  hostBlacklist: [],
};

export const hoarder = {
  email: "hoarder@example.com",
  sources: {
    backlog: { id: "9c3e5a71-4b2d-4f86-a0e9-3d7c1b5f8e24", ...feeds.backlog },
  },
  titleBlacklist: [],
  hostBlacklist: [],
};

export const procrastinator = {
  email: "procrastinator@example.com",
  newspaperDeliveryEmail: "procrastinator@kindle.example.com",
  source: { id: "b8d4e1f2-7a3c-4e95-8b06-1c2d3e4f5a6b", url: feeds.mixed.url, addedAgo: 30 * DAY },
  rareSource: {
    id: "3e9a7c1d-5f2b-4d84-9a6e-0b1c2d3e4f5a",
    url: "https://notes.kasia-nowak.dev/feed.xml",
    addedAgo: 30 * DAY,
  },
  hostWithoutFeed: "economist.com",
  inbox: [
    {
      url: "https://simonwillison.net/2026/Oct/22/sqlite-vectors/",
      commentsUrl: "https://lobste.rs/s/x1y2z3/vector_search_in_sqlite",
      title: "Vector search in SQLite is now good enough for most side projects",
      description:
        "Notes on sqlite-vec 0.3, what changed in the index format, and benchmarks against pgvector on a laptop with a million rows and a cold cache.",
      readingTime: 6,
      kind: ArticleKindEnum.article,
      interest: 0.91,
      clickbait: false,
      source: "main",
      addedAgo: 12 * MINUTE,
    },
    {
      url: "https://jvns.ca/blog/2026/10/21/how-dns-ttl-actually-works/",
      title: "How DNS TTLs actually work (and why your change took 3 hours)",
      description: "Resolvers, negative caching, and the surprising number of places a TTL is ignored.",
      readingTime: 11,
      kind: ArticleKindEnum.article,
      interest: 0.25,
      clickbait: true,
      source: "main",
      addedAgo: 2 * HOUR,
    },
    {
      url: "https://www.theverge.com/2026/10/21/apple-vision-pro-price-cut",
      title: "Apple cuts the Vision Pro price again as sales stall",
      description: "The headset now starts at $2,499 in the US, with a cheaper model rumoured for spring.",
      readingTime: 3,
      kind: ArticleKindEnum.article,
      interest: 0.04,
      clickbait: null,
      source: null,
      addedAgo: 3 * HOUR,
    },
    {
      url: "https://martinfowler.com/articles/event-sourcing-in-practice-a-decade-later-what-we-learned-from-running-it-in-production.html",
      title:
        "Event sourcing in practice, a decade later: what we learned from running it in production across eleven teams",
      description:
        "Upcasting, projections that drift, snapshots nobody needed, and the one decision we would make differently if we were starting again tomorrow morning with what we know now.",
      readingTime: 24,
      kind: ArticleKindEnum.article,
      interest: 0.18,
      clickbait: null,
      source: null,
      addedAgo: 5 * HOUR,
    },
    {
      url: "https://danluu.com/slow-websites-2026/",
      title: null,
      description: null,
      readingTime: null,
      kind: ArticleKindEnum.article,
      interest: null,
      clickbait: null,
      source: "main",
      addedAgo: 8 * HOUR,
    },
    {
      url: "https://lobste.rs/s/x1y2z3/why_i_stopped_using_orms",
      title: "Why I stopped using ORMs",
      description: "Three years, two rewrites and one very long migration later.",
      readingTime: 7,
      kind: ArticleKindEnum.article,
      interest: 0.1,
      clickbait: null,
      source: "main",
      addedAgo: 1 * DAY,
    },
    {
      url: "https://www.economist.com/finance-and-economics/2026/10/20/the-euro-zones-quiet-recovery",
      title: "The euro zone's quiet recovery",
      description: "Growth is back above 1%, and almost nobody noticed.",
      readingTime: null,
      kind: ArticleKindEnum.article,
      interest: 0.09,
      clickbait: null,
      source: null,
      addedAgo: 2 * DAY,
    },
    {
      url: "https://www.youtube.com/watch?v=DngAZyWMGR0",
      title: "Making Architecture Matter",
      description: null,
      readingTime: 1,
      kind: ArticleKindEnum.video,
      interest: 0.3,
      clickbait: null,
      source: null,
      addedAgo: 3 * DAY,
    },
    {
      url: "https://overreacted.io/the-two-reacts/",
      title: "The two Reacts",
      description: null,
      readingTime: 14,
      kind: ArticleKindEnum.article,
      interest: 0.83,
      clickbait: null,
      source: "main",
      addedAgo: 4 * DAY,
    },
    {
      url: "https://notes.kasia-nowak.dev/posts/2026/10/a-very-long-slug-that-keeps-going-to-test-how-the-url-line-truncates-on-small-screens",
      title: "Notes on a very long URL",
      description: null,
      readingTime: 2,
      kind: ArticleKindEnum.article,
      interest: null,
      clickbait: null,
      source: "rare",
      addedAgo: 9 * DAY,
    },
  ] as const,
};

export const procrastinatorMutation = {
  email: "procrastinator-mutation@example.com",
  newspaperDeliveryEmail: "procrastinator-mutation@kindle.example.com",
  source: { id: "d1e2f3a4-5b6c-4d7e-8f90-a1b2c3d4e5f6", url: feeds.mixed.url, addedAgo: 30 * DAY },
  rareSource: {
    id: "6b4d2f8e-1a3c-4e57-b9d0-c2e4f6a8b0d1",
    url: procrastinator.rareSource.url,
    addedAgo: 30 * DAY,
  },
  hostWithoutFeed: procrastinator.hostWithoutFeed,
  inbox: procrastinator.inbox,
};

export const polyglot = {
  email: "polyglot@example.com",
  language: "pl",
  newspaperDeliveryEmail: "polyglot@kindle.example.com",
};

export const polyglotMutation = {
  email: "polyglot-mutation@example.com",
  language: "pl",
  newspaperDeliveryEmail: "polyglot-mutation@kindle.example.com",
};

export const disposable = { email: "disposable@example.com" };

type NewspaperFixture = {
  createdAgo: number;
  articles: ReadonlyArray<{ url: string; title: string | null; skipped: boolean }>;
} & (
  | { status: "scheduled" | "sent" }
  | {
      status: "failed";
      reason:
        "missing_delivery_email" | "no_readable_articles" | "outside_reservation_window" | "unspecified";
    }
);

const filler = Array.from({ length: 6 }, (_, index): NewspaperFixture => ({
  status: "sent",
  createdAgo: (10 + index) * DAY,
  articles: [
    {
      url: `https://brr.fyi/posts/${index + 1}`,
      title: `Notes from the station, part ${index + 1}`,
      skipped: false,
    },
  ],
}));

const newspapers: ReadonlyArray<NewspaperFixture> = [
  {
    status: "scheduled",
    createdAgo: 1 * HOUR,
    articles: [
      {
        url: "https://matklad.github.io/2026/10/29/ci-in-one-file.html",
        title: "CI in one file",
        skipped: false,
      },
      {
        url: "https://www.quantamagazine.org/the-shape-of-primes/",
        title: "The hidden shape of prime numbers",
        skipped: false,
      },
    ],
  },
  {
    status: "sent",
    createdAgo: 1 * DAY,
    articles: [
      { url: "https://overreacted.io/a-chain-reaction/", title: "A chain reaction", skipped: false },
      {
        url: "https://www.economist.com/finance-and-economics/the-euro-zones-quiet-recovery",
        title: "The euro zone's quiet recovery",
        skipped: true,
      },
      { url: "https://danluu.com/cocktail-ideas/", title: null, skipped: false },
    ],
  },
  {
    status: "failed",
    reason: "missing_delivery_email",
    createdAgo: 3 * DAY,
    articles: [
      {
        url: "https://notes.kasia-nowak.dev/posts/why-i-stopped-using-orms",
        title: "Why I stopped using ORMs",
        skipped: false,
      },
    ],
  },
  {
    status: "failed",
    reason: "no_readable_articles",
    createdAgo: 6 * DAY,
    articles: [
      {
        url: "https://www.ft.com/content/europes-battery-bet",
        title: "Europe's battery bet",
        skipped: false,
      },
    ],
  },
  {
    status: "failed",
    reason: "outside_reservation_window",
    createdAgo: 8 * DAY,
    articles: [
      {
        url: "https://www.bbc.com/future/why-we-sleep-worse-in-autumn",
        title: "Why we sleep worse in autumn",
        skipped: false,
      },
    ],
  },
  {
    status: "failed",
    reason: "unspecified",
    createdAgo: 9 * DAY,
    articles: [
      { url: "https://lwn.net/Articles/990001/", title: "A look at the 6.12 merge window", skipped: false },
    ],
  },
  ...filler,
];

export const subscriber = { email: "subscriber@example.com", newspapers };
