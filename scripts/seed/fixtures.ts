const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const password = "1234567890";

export const feeds = {
  fresh: {
    url: "https://overreacted.io/rss.xml",
    addedAgo: 2 * DAY,
    newestAgo: 2 * DAY,
    articles: { read: 0, delivered: 0, dismissed: 0, unread: 0 },
  },
  silent: {
    url: "https://danluu.com/atom.xml",
    addedAgo: 96 * DAY,
    newestAgo: 60 * DAY,
    articles: { read: 3, delivered: 0, dismissed: 0, unread: 0 },
  },
  sparse: {
    url: "https://jvns.ca/atom.xml",
    addedAgo: 95 * DAY,
    newestAgo: 4 * DAY,
    articles: { read: 1, delivered: 0, dismissed: 0, unread: 0 },
  },
  longUrl: {
    url: "https://engineering.example-company-with-a-very-long-domain-name.com/blog/category/distributed-systems/feed.xml",
    addedAgo: 97 * DAY,
    newestAgo: 9 * DAY,
    articles: { read: 1, delivered: 0, dismissed: 4, unread: 0 },
  },
  alarm: {
    url: "https://www.theverge.com/rss/index.xml",
    addedAgo: 98 * DAY,
    newestAgo: 1 * HOUR,
    articles: { read: 0, delivered: 0, dismissed: 10, unread: 0 },
  },
  mixed: {
    url: "https://lobste.rs/rss",
    addedAgo: 99 * DAY,
    newestAgo: 20 * MINUTE,
    articles: { read: 50, delivered: 10, dismissed: 20, unread: 10 },
  },
  healthy: {
    url: "https://simonwillison.net/atom/everything/",
    addedAgo: 100 * DAY,
    newestAgo: 3 * HOUR,
    articles: { read: 24, delivered: 0, dismissed: 8, unread: 0 },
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
};

export const readerMutation = {
  email: "reader-mutation@example.com",
  sources: {
    sparse: { id: "2ce1d927-dd5f-462b-899f-1579dd563270", ...feeds.sparse },
    fresh: { id: "e2929b43-254d-4d87-80ce-6c79a43b42a9", ...feeds.fresh },
  },
  titleBlacklist: ["crypto", "webinar", "slop"],
};

export const readerSourceMutation = {
  email: "reader-source-mutation@example.com",
  sources: {
    sparse: { id: "5b0d8b1c-3f6a-4c52-9d0e-7a1f2c3b4d5e", ...feeds.sparse },
    fresh: { id: "a3f1c9e2-6d47-4b8a-8c15-2e9b7d0f4a61", ...feeds.fresh },
  },
  titleBlacklist: [],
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
