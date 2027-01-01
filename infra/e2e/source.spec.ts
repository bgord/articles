import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Source - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("shows the source title", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.healthy.id}`);

    await expect(page).toHaveTitle("Simon Willison's Weblog - Articles");
    await expect(
      page.getByRole("heading", { level: 1, name: "Simon Willison's Weblog", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: fixtures.reader.sources.healthy.url, exact: true }),
    ).toHaveAttribute("href", fixtures.reader.sources.healthy.url);
  });

  test("opens the source from the list and goes back", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("link", { name: fixtures.reader.sources.mixed.url, exact: true }).click();

    await expect(page).toHaveURL(`/sources/${fixtures.reader.sources.mixed.id}`);
    await expect(page).toHaveTitle("lobste.rs - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "lobste.rs/rss", exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Back" }).click();

    await expect(page).toHaveURL("/sources");
    await expect(page.getByRole("heading", { level: 1, name: "Sources 7", exact: true })).toBeVisible();
  });

  test("shows the source icon", async ({ page }) => {
    const main = page.getByRole("main");

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(main.getByRole("presentation")).toHaveAttribute(
      "src",
      `/api/sources/${fixtures.reader.sources.mixed.id}/icon`,
    );
    await expect(main.getByRole("presentation")).toHaveJSProperty("naturalWidth", 16);
    await expect(main.getByText("L", { exact: true })).toBeHidden();
  });

  test("shows the source initial without a source icon", async ({ page }) => {
    const main = page.getByRole("main");

    await page.goto(`/sources/${fixtures.reader.sources.healthy.id}`);

    await expect(main.getByRole("presentation")).toHaveCount(0);
    await expect(main.getByText("S", { exact: true })).toBeVisible();
  });

  test("shows the source address", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.longUrl.id}`);

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "engineering.example-company-with-a-very-long-domain-name.com/blog/category/distributed-systems/feed.xml",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", {
        name: "engineering.example-company-with-a-very-long-domain-name.com/blog/category/distributed-systems/feed.xml",
        exact: true,
      }),
    ).toHaveAttribute("href", fixtures.reader.sources.longUrl.url);
    await expect(page.getByRole("button", { name: "More actions", exact: true })).toBeVisible();
  });

  test("refreshes the source", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.healthy.id}`);
    await page.route(`**/api/sources/${fixtures.reader.sources.healthy.id}`, async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      await route.fulfill({ response, json: { ...json, data: { ...json.data, title: "Simon Willison" } } });
    });

    await page.getByRole("button", { name: "More actions", exact: true }).click();
    await page.getByRole("menuitem", { name: "Refresh", exact: true }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Simon Willison", exact: true })).toBeVisible();
    await expect(page).toHaveURL(`/sources/${fixtures.reader.sources.healthy.id}`);
  });

  test("shows the reading time of an article and the kind of a video", async ({ page }) => {
    const article = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });
    const video = page.getByRole("listitem", { name: "https://lobste.rs/posts/2", exact: true });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);
    await page.route(`**/api/sources/${fixtures.reader.sources.mixed.id}`, async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      const [first, second, ...rest] = json.articles.entries;
      const entries = [{ ...first, readingTime: 6 }, { ...second, kind: "video", readingTime: 1 }, ...rest];
      await route.fulfill({ response, json: { ...json, articles: { ...json.articles, entries } } });
    });

    await page.getByRole("button", { name: "More actions", exact: true }).click();
    await page.getByRole("menuitem", { name: "Refresh", exact: true }).click();

    await expect(article.getByText("6 min", { exact: true })).toBeVisible();
    await expect(video.getByText("Video", { exact: true })).toBeVisible();
    await expect(video.getByText("1 min", { exact: true })).toBeHidden();
  });

  test("shows the source quality", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(page.getByRole("img", { name: "75% of articles kept", exact: true })).toBeVisible();
    await expect(page.getByText("75%", { exact: true })).toBeVisible();
    await expect(page.getByText("60 of 80 articles kept in the last 90 days", { exact: true })).toBeVisible();
    await expect(page.getByText("You never keep articles from this source", { exact: true })).toBeHidden();
    await expect(page.getByText("Most articles are clickbait", { exact: true })).toBeHidden();
  });

  test("pluralizes the source quality for a single article", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    await expect(page.getByText("1 of 1 article kept in the last 90 days", { exact: true })).toBeVisible();
  });

  test("shows the alarm for a source with no kept articles", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.alarm.id}`);

    await expect(page.getByRole("img", { name: "0% of articles kept", exact: true })).toBeVisible();
    await expect(page.getByRole("img", { name: "Never kept", exact: true })).toBeVisible();
    await expect(page.getByText("0%", { exact: true })).toBeVisible();
    await expect(page.getByText("0 of 10 articles kept in the last 90 days", { exact: true })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveText([
      "You never keep articles from this source",
      "Most articles are clickbait",
    ]);
  });

  test("shows the alarm for a clickbait-heavy source", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.alarm.id}`);

    await expect(page.getByRole("img", { name: "Mostly clickbait", exact: true })).toBeVisible();
    await expect(page.getByText("Most articles are clickbait", { exact: true })).toBeVisible();
  });

  test("shows the alarm for a failing source", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.silent.id}`);

    await expect(page.getByRole("alert")).toContainText("Feed failing since");
    await expect(
      page.getByRole("alert").getByText("timeout.cancellable.exceeded", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("You never keep articles from this source", { exact: true })).toBeHidden();
    await expect(page.getByRole("img", { name: "Feed failing", exact: true })).toBeVisible();
  });

  test("hides the alarm for a source failing for less than a day", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    await expect(page.getByRole("alert")).toBeHidden();
  });

  test("shows a source that is not rated yet", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(page.getByRole("img", { name: "Too few articles to rate", exact: true })).toBeVisible();
    await expect(
      page.getByText("Too few articles in the last 90 days to rate", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("You never keep articles from this source", { exact: true })).toBeHidden();
  });

  test("shows the source cadence", async ({ page }) => {
    const cadence = page.getByRole("listitem", { name: "Cadence" });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(cadence.getByText("Several a day", { exact: true })).toBeVisible();
    await expect(cadence.getByText("90 in 30 days", { exact: true })).toBeVisible();
  });

  test("shows the cadence of a silent source", async ({ page }) => {
    const cadence = page.getByRole("listitem", { name: "Cadence" });

    await page.goto(`/sources/${fixtures.reader.sources.silent.id}`);

    await expect(cadence.getByText("None in 30 days", { exact: true })).toBeVisible();
  });

  test("shows the cadence of a source with no articles", async ({ page }) => {
    const cadence = page.getByRole("listitem", { name: "Cadence" });

    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(cadence.getByText("Waiting for the first article", { exact: true })).toBeVisible();
    await expect(cadence.getByText("Waiting for the first article", { exact: true })).toBeVisible();
  });

  test("shows the source clickbait share", async ({ page }) => {
    const clickbait = page.getByRole("listitem", { name: "Clickbait" });

    await page.goto(`/sources/${fixtures.reader.sources.alarm.id}`);

    await expect(clickbait.getByText("60%", { exact: true })).toBeVisible();
    await expect(clickbait.getByText("6 of 10 in 90 days", { exact: true })).toBeVisible();
  });

  test("shows no clickbait share for a source with no assessed articles", async ({ page }) => {
    const clickbait = page.getByRole("listitem", { name: "Clickbait" });

    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(clickbait.getByText("—", { exact: true })).toBeVisible();
    await expect(clickbait.getByText("None assessed in 90 days", { exact: true })).toBeVisible();
  });

  test("shows when the source was added", async ({ page }) => {
    const added = page.getByRole("listitem", { name: "Added" });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(added.getByRole("time")).toBeVisible();
  });

  test("lists the newest articles first", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.silent.id}`);

    await expect(page.getByRole("heading", { level: 2, name: "Articles 3", exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Articles", exact: true }).getByRole("link")).toHaveText([
      "danluu.com/posts/1",
      "danluu.com/posts/2",
      "danluu.com/posts/3",
    ]);
    await expect(page.getByText("No articles yet", { exact: true })).toBeHidden();
  });

  test("opens an article in a new tab", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    const article = page.getByRole("link", { name: "jvns.ca/posts/1", exact: true });

    await expect(article).toHaveAttribute("href", "https://jvns.ca/posts/1");
    await expect(article).toHaveAttribute("target", "_blank");
  });

  test("shows a source article", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(row.getByRole("link", { name: "lobste.rs/posts/1" })).toHaveAttribute(
      "href",
      "https://lobste.rs/posts/1",
    );
    await expect(row.getByText("Read", { exact: true })).toBeVisible();
    await expect(row.getByText(/ min$/)).toBeHidden();
    await expect(row.getByRole("time")).toBeVisible();
    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toBeHidden();
  });

  test("shows the status of a source article", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://www.theverge.com/posts/1", exact: true });

    await page.goto(`/sources/${fixtures.reader.sources.alarm.id}`);

    await expect(row.getByText("Dismissed", { exact: true })).toBeVisible();
  });

  test("shows the clickbait marker of a source article", async ({ page }) => {
    const clickbait = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });
    const unassessed = page.getByRole("listitem", { name: "https://lobste.rs/posts/2", exact: true });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(clickbait.getByRole("img", { name: "Clickbait" })).toBeVisible();
    await expect(unassessed.getByRole("img", { name: "Clickbait" })).toBeHidden();
  });

  test("shows the first page of articles", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(page.getByRole("list", { name: "Articles", exact: true }).getByRole("link")).toHaveCount(20);
    await expect(page.getByRole("heading", { level: 2, name: "Articles 90", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Load more" })).toBeVisible();
  });

  test("loads more articles", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByRole("list", { name: "Articles", exact: true }).getByRole("link")).toHaveCount(40);
    await expect(
      page.getByRole("list", { name: "Articles", exact: true }).getByRole("link").nth(20),
    ).toHaveText("lobste.rs/posts/21");
    await expect(page.getByRole("heading", { level: 2, name: "Articles 90", exact: true })).toBeVisible();
  });

  test("hides load more for a source with a single page of articles", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.silent.id}`);

    await expect(page.getByRole("heading", { level: 2, name: "Articles 3", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("shows the error when loading more articles fails", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);
    await page.route(`**/api/sources/${fixtures.reader.sources.mixed.id}`, (route) =>
      route.fulfill({ status: 500 }),
    );

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByText("Could not load more", { exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Articles", exact: true }).getByRole("link")).toHaveCount(20);
  });

  test("shows the empty state for a source with no articles", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(
      page.getByText("New articles appear here", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Articles" })).toBeHidden();
  });

  test("keeps the source when removing is cancelled", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await page.getByRole("button", { name: "More actions", exact: true }).click();
    await page.getByRole("menuitem", { name: "Remove", exact: true }).click();

    await expect(page.getByRole("dialog", { name: "Remove source" })).toHaveAccessibleDescription(
      "Existing articles stay.",
    );

    await page.getByRole("dialog", { name: "Remove source" }).getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByRole("dialog", { name: "Remove source" })).toBeHidden();
    await expect(page).toHaveURL(`/sources/${fixtures.reader.sources.mixed.id}`);
    await expect(page.getByRole("heading", { level: 1, name: "lobste.rs/rss", exact: true })).toBeVisible();
  });

  test("shows the error when removing the source fails", async ({ page }) => {
    await page.route("**/api/sources/*/remove", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await page.getByRole("button", { name: "More actions", exact: true }).click();
    await page.getByRole("menuitem", { name: "Remove", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Remove source" })
      .getByRole("button", { name: "Remove", exact: true })
      .click();

    await expect(page.getByText("Could not remove the source", { exact: true })).toBeVisible();
    await expect(page).toHaveURL(`/sources/${fixtures.reader.sources.mixed.id}`);
  });

  test("pluralizes the counts in Polish", async ({ page, context, baseURL }) => {
    const cadence = page.getByRole("listitem", { name: "Częstotliwość" });

    await context.addCookies([{ name: "language", value: "pl", url: baseURL }]);
    await page.goto(`/sources/${fixtures.reader.sources.silent.id}`);

    await expect(
      page.getByText("Zachowano 3 z 3 artykułów w ostatnich 90 dni", { exact: true }),
    ).toBeVisible();
    await expect(cadence.getByText("Brak w 30 dni", { exact: true })).toBeVisible();

    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    await expect(
      page.getByText("Zachowano 1 z 1 artykułu w ostatnich 90 dni", { exact: true }),
    ).toBeVisible();
    await expect(cadence.getByText("1 w 30 dni", { exact: true })).toBeVisible();
  });
});

test.describe("Source - procrastinator", () => {
  test.use({ storageState: ".auth/procrastinator.json" });

  test("shows an unread source article", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto(`/sources/${fixtures.procrastinator.source.id}`);

    await expect(
      row.getByRole("link", {
        name: "Vector search in SQLite is now good enough for most side projects",
        exact: true,
      }),
    ).toHaveAttribute("href", "https://simonwillison.net/2026/Oct/22/sqlite-vectors/");
    await expect(row.getByText("Unread", { exact: true })).toBeVisible();
    await expect(row.getByText("6 min", { exact: true })).toBeVisible();
    await expect(row.getByRole("link", { name: "Open comments", exact: true })).toHaveAttribute(
      "href",
      "https://lobste.rs/s/x1y2z3/vector_search_in_sqlite",
    );
  });
});
