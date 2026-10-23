import * as tools from "@bgord/tools";

export const password = "1234567890";

export const feeds = {
  fresh: {
    url: "https://overreacted.io/rss.xml",
    addedAgo: tools.Duration.Days(2),
    newestAgo: tools.Duration.Days(2),
    articles: { read: 0, delivered: 0, dismissed: 0, unread: 0 },
  },
  silent: {
    url: "https://danluu.com/atom.xml",
    addedAgo: tools.Duration.Days(96),
    newestAgo: tools.Duration.Days(60),
    articles: { read: 3, delivered: 0, dismissed: 0, unread: 0 },
  },
  longUrl: {
    url: "https://engineering.example-company-with-a-very-long-domain-name.com/blog/category/distributed-systems/feed.xml",
    addedAgo: tools.Duration.Days(97),
    newestAgo: tools.Duration.Days(9),
    articles: { read: 1, delivered: 0, dismissed: 4, unread: 0 },
  },
  alarm: {
    url: "https://www.theverge.com/rss/index.xml",
    addedAgo: tools.Duration.Days(98),
    newestAgo: tools.Duration.Hours(1),
    articles: { read: 0, delivered: 0, dismissed: 10, unread: 0 },
  },
  mixed: {
    url: "https://lobste.rs/rss",
    addedAgo: tools.Duration.Days(99),
    newestAgo: tools.Duration.Minutes(20),
    articles: { read: 2, delivered: 1, dismissed: 4, unread: 3 },
  },
  healthy: {
    url: "https://simonwillison.net/atom/everything/",
    addedAgo: tools.Duration.Days(100),
    newestAgo: tools.Duration.Hours(3),
    articles: { read: 8, delivered: 0, dismissed: 2, unread: 0 },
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
    fresh: { id: "e2c5ed13-f233-4767-8407-0cf1223f3486", ...feeds.fresh },
  },
};

export const readerMutation = {
  email: "reader-mutation@example.com",
  sources: {
    healthy: { id: "b7c9e650-1aa7-4f8c-bfe0-75cc740feb70", ...feeds.healthy },
    mixed: { id: "e8026353-7c44-4a5d-8818-5d21978a1f14", ...feeds.mixed },
    alarm: { id: "d84e3431-65a5-4daa-b4d0-a29f6f73fb94", ...feeds.alarm },
    longUrl: { id: "0460a578-bdae-4c5c-ba95-303a893bbd2c", ...feeds.longUrl },
    silent: { id: "a94e3820-2749-4e47-a2a1-a487ad1e1ea0", ...feeds.silent },
    fresh: { id: "e2929b43-254d-4d87-80ce-6c79a43b42a9", ...feeds.fresh },
  },
};
