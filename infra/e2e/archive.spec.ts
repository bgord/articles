import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Archive - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("shows the archive empty state", async ({ page }) => {
    await page.goto("/archive");

    await expect(page).toHaveTitle("Archive - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "Archive", exact: true })).toBeVisible();
    await expect(page.getByText("Nothing archived yet", { exact: true })).toBeVisible();
    await expect(page.getByText("Read and dismissed articles go here", { exact: true })).toBeVisible();
    await expect(page.getByRole("searchbox", { name: "Search archive" })).toBeHidden();
    await expect(page.getByRole("combobox", { name: "Status" })).toBeHidden();
  });

  test("shows empty statistics", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation").getByRole("link", { name: "Archive" }).click();

    await page.getByRole("button", { name: "Statistics" }).click();

    await expect(page.getByRole("dialog", { name: "Statistics" }).getByRole("definition")).toHaveText([
      "~1 per day1",
      "0",
      "0",
      "0",
      "0",
      "0",
      "0",
      "0",
    ]);
  });
});

test.describe("Archive - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("lists the archived articles by the most recently archived first", async ({ page }) => {
    await page.goto("/archive");

    await expect(page.getByRole("combobox", { name: "Status" })).toHaveValue("");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 131", exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(20);
    await expect(page.getByRole("main").getByRole("listitem").nth(0)).toHaveAccessibleName(
      "https://lobste.rs/posts/1",
    );
    await expect(page.getByRole("main").getByRole("listitem").nth(1)).toHaveAccessibleName(
      "https://www.theverge.com/posts/1",
    );
    await expect(page.getByRole("main").getByRole("listitem").nth(2)).toHaveAccessibleName(
      "https://simonwillison.net/posts/1",
    );
    await expect(
      page.getByRole("listitem", { name: "https://simonwillison.net/posts/2", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Running a personal search engine on a Raspberry Pi for a year.", { exact: true }),
    ).toBeHidden();
  });

  test("shows an archived article", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });

    await page.goto("/archive");

    await expect(row.getByRole("link", { name: "lobste.rs/posts/1" })).toHaveAttribute(
      "href",
      "https://lobste.rs/posts/1",
    );
    await expect(row.getByText("Read", { exact: true })).toBeVisible();
    await expect(row.getByText(/ min$/)).toBeHidden();
    await expect(row.getByRole("time")).toBeVisible();
    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toBeVisible();
  });

  test("shows the archived article source title", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://simonwillison.net/posts/1", exact: true });

    await page.goto("/archive");

    await expect(row.getByRole("link", { name: "Simon Willison's Weblog", exact: true })).toBeVisible();
  });

  test("shows the clickbait marker", async ({ page }) => {
    const clickbait = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });
    const unassessed = page.getByRole("listitem", { name: "https://simonwillison.net/posts/1", exact: true });

    await page.goto("/archive");

    await expect(clickbait.getByRole("img", { name: "Clickbait" })).toBeVisible();
    await expect(unassessed.getByRole("img", { name: "Clickbait" })).toBeHidden();
  });

  test("shows the reading time of an article and the kind of a video", async ({ page }) => {
    const rows = page.getByRole("main").getByRole("listitem");

    await page.goto("/");
    await page.route("**/api/articles/archive", async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      const [article, video, ...entries] = json.data.entries;

      await route.fulfill({
        response,
        json: {
          ...json,
          data: {
            ...json.data,
            entries: [
              { ...article, readingTime: 6 },
              { ...video, kind: "video", readingTime: 1 },
              ...entries,
            ],
          },
        },
      });
    });
    await page.getByRole("navigation").getByRole("link", { name: "Archive" }).click();

    await expect(rows.nth(0).getByText("6 min", { exact: true })).toBeVisible();
    await expect(rows.nth(1).getByText("Video", { exact: true })).toBeVisible();
    await expect(rows.nth(1).getByText("1 min", { exact: true })).toBeHidden();
  });

  test("shows restore for a read or dismissed article", async ({ page }) => {
    const read = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });
    const dismissed = page.getByRole("listitem", { name: "https://www.theverge.com/posts/1", exact: true });

    await page.goto("/archive");

    await expect(dismissed.getByText("Dismissed", { exact: true })).toBeVisible();
    await expect(dismissed.getByRole("button", { name: "Restore to inbox" })).toBeVisible();
    await expect(read.getByText("Read", { exact: true })).toBeVisible();
    await expect(read.getByRole("button", { name: "Restore to inbox" })).toBeVisible();
  });

  test("shows the article actions on the active row only", async ({ page }) => {
    const first = page.getByRole("main").getByRole("listitem").nth(0);
    const second = page.getByRole("main").getByRole("listitem").nth(1);
    const favorite = page.getByRole("button", { name: "Favorite", exact: true });
    const restore = page.getByRole("button", { name: "Restore to inbox", exact: true });

    await page.goto("/archive");

    await expect(first.locator(favorite)).toHaveCSS("opacity", "0");
    await expect(first.locator(restore)).toHaveCSS("opacity", "0");

    await first.hover();

    await expect(first.locator(favorite)).toHaveCSS("opacity", "1");
    await expect(first.locator(restore)).toHaveCSS("opacity", "1");
    await expect(second.locator(favorite)).toHaveCSS("opacity", "0");
    await expect(second.locator(restore)).toHaveCSS("opacity", "0");
  });

  test("shows restore for a delivered article", async ({ page }) => {
    const delivered = page.getByRole("listitem", { name: "https://lobste.rs/posts/51", exact: true });

    await page.goto("/archive?status=delivered");

    await expect(delivered.getByText("Delivered", { exact: true })).toBeVisible();
    await expect(delivered.getByRole("button", { name: "Restore to inbox" })).toBeVisible();
  });

  test("shows an error when the article cannot be restored", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });

    await page.goto("/archive");
    await page.route("**/api/articles/*/restore", (route) => route.fulfill({ status: 500 }));

    await row.getByRole("button", { name: "Restore to inbox" }).click();

    await expect(row.getByText("Could not restore the article", { exact: true })).toBeVisible();

    await page.route("**/api/articles/*/restore", (route) => route.fulfill({ status: 200 }));
    await row.getByRole("button", { name: "Restore to inbox" }).click();

    await expect(row.getByText("Could not restore the article", { exact: true })).toBeHidden();
  });

  test("refreshes the archive when the article cannot be restored", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });

    await page.goto("/archive");
    await page.route("**/api/articles/*/restore", (route) => route.fulfill({ status: 412 }));
    await page.route("**/api/articles/archive", async (route) => {
      const response = await route.fetch();

      await route.fulfill({ response, json: { ...(await response.json()), count: 132 } });
    });

    await row.getByRole("button", { name: "Restore to inbox" }).click();

    await expect(row.getByText("Could not restore the article", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Archive 132", exact: true })).toBeVisible();
  });

  test("shows an error when the favorite cannot be updated", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });

    await page.goto("/archive");
    await page.route("**/api/articles/*/favorite/*", (route) => route.fulfill({ status: 500 }));

    await row.getByRole("button", { name: "Favorite", pressed: false }).click();

    await expect(row.getByText("Could not update favorites", { exact: true })).toBeVisible();
    await expect(row.getByRole("button", { name: "Favorite", pressed: false })).toBeVisible();

    await page.route("**/api/articles/*/favorite/*", (route) => route.fulfill({ status: 200 }));
    await row.getByRole("button", { name: "Favorite", pressed: false }).click();

    await expect(row.getByText("Could not update favorites", { exact: true })).toBeHidden();
  });

  test("filters the archive by status", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("combobox", { name: "Status" }).selectOption("delivered");

    await expect(page).toHaveURL("/archive?status=delivered");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 10", exact: true })).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("listitem").getByText("Delivered", { exact: true }),
    ).toHaveCount(10);
    await expect(page.getByRole("main").getByRole("listitem").first()).toHaveAccessibleName(
      "https://lobste.rs/posts/51",
    );
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("searches the archive", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("searchbox", { name: "Search archive" }).fill("theverge");

    await expect(page).toHaveURL("/archive?query=theverge");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 10", exact: true })).toBeVisible();
    await expect(page.getByRole("listitem", { name: "theverge.com" })).toHaveCount(10);
  });

  test("searches the archive by description", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("searchbox", { name: "Search archive" }).fill("raspberry");

    await expect(page).toHaveURL("/archive?query=raspberry");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 1", exact: true })).toBeVisible();
    await expect(
      page.getByRole("listitem", { name: "https://simonwillison.net/posts/2", exact: true }),
    ).toHaveCount(1);
    await expect(
      page.getByText("Running a personal search engine on a Raspberry Pi for a year.", { exact: true }),
    ).toBeVisible();
  });

  test("searches the archive by words in any order", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("searchbox", { name: "Search archive" }).fill("raspberry simonwillison running");

    await expect(page.getByRole("heading", { level: 1, name: "Archive 1", exact: true })).toBeVisible();
    await expect(
      page.getByText("Running a personal search engine on a Raspberry Pi for a year.", { exact: true }),
    ).toBeVisible();
  });

  test("searches the archive by url", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "Notes on SQLite query planning", exact: true });

    await page.goto("/archive");

    await page.getByRole("searchbox", { name: "Search archive" }).fill("simonwillison.net/posts/3");

    await expect(
      row.getByRole("link", { name: "https://simonwillison.net/posts/3", exact: true }),
    ).toBeVisible();
  });

  test("ignores a search shorter than three characters", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("searchbox", { name: "Search archive" }).fill("ve");

    await expect(page).toHaveURL("/archive?query=ve");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 131", exact: true })).toBeVisible();
  });

  test("shows no matches for a search", async ({ page }) => {
    await page.goto("/archive?query=kubernetes");

    await expect(page.getByText("No articles match", { exact: true })).toBeVisible();
    await expect(page.getByText("Try another word or status", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Archive 0", exact: true })).toBeHidden();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(0);
    await expect(page.getByText("Nothing archived yet", { exact: true })).toBeHidden();
  });

  test("clears the filters", async ({ page }) => {
    await page.goto("/archive?status=dismissed&query=theverge");

    await page.getByRole("button", { name: "Clear" }).click();

    await expect(page).toHaveURL("/archive");
    await expect(page.getByRole("searchbox", { name: "Search archive" })).toHaveValue("");
    await expect(page.getByRole("combobox", { name: "Status" })).toHaveValue("");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 131", exact: true })).toBeVisible();
  });

  test("loads more articles", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(40);
    await expect(page.getByRole("heading", { level: 1, name: "Archive 131", exact: true })).toBeVisible();
  });

  test("keeps the loaded articles and the position when going back", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("button", { name: "Load more" }).click();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(40);

    await page.getByRole("main").getByRole("listitem").nth(35).scrollIntoViewIfNeeded();
    const position = await page.evaluate(() => window.scrollY);
    await page.evaluate(() => document.querySelector<HTMLAnchorElement>('nav a[href="/profile"]')?.click());
    await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
    await page.goBack();

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(40);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toEqual(position);
  });

  test("keeps the loaded articles when going back to a filtered archive", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("combobox", { name: "Status" }).selectOption("read");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 79", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Load more" }).click();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(40);

    await page.evaluate(() => document.querySelector<HTMLAnchorElement>('nav a[href="/profile"]')?.click());
    await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
    await page.goBack();

    await expect(page).toHaveURL("/archive?status=read");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(40);
  });

  test("shows the error when loading more articles fails", async ({ page }) => {
    await page.goto("/archive");
    await page.route("**/api/articles/archive", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByText("Could not load more", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(20);
  });

  test("shows the statistics", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation").getByRole("link", { name: "Archive" }).click();

    await page.getByRole("button", { name: "Statistics" }).click();

    await expect(page.getByRole("dialog", { name: "Statistics" }).getByRole("term")).toHaveText([
      "Visits today",
      "Added",
      "Delivered",
      "Unread",
      "Opened",
      "Read",
      "Dismissed",
      "Favorites",
    ]);
    await expect(page.getByRole("dialog", { name: "Statistics" }).getByRole("definition")).toHaveText([
      "~1 per day1",
      "~2 per day141",
      "10",
      "10",
      "0",
      "79",
      "42",
      "0",
    ]);
  });

  test("closes the statistics", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("button", { name: "Statistics" }).click();
    await page.getByRole("dialog", { name: "Statistics" }).getByRole("button", { name: "Close" }).click();

    await expect(page.getByRole("dialog", { name: "Statistics" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Statistics" })).toBeVisible();
  });

  test("shows the source icon", async ({ page }) => {
    const mixed = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });
    const healthy = page.getByRole("listitem", { name: "https://simonwillison.net/posts/1", exact: true });

    await page.goto("/archive");

    await expect(mixed.getByRole("presentation")).toHaveAttribute(
      "src",
      `/api/sources/${fixtures.reader.sources.mixed.id}/icon`,
    );
    await expect(mixed.getByRole("presentation")).toHaveJSProperty("naturalWidth", 16);
    await expect(healthy.getByRole("presentation")).toHaveCount(0);
  });

  test("closes the statistics with Escape", async ({ page }) => {
    await page.goto("/archive");
    await page.getByRole("button", { name: "Statistics" }).click();

    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog", { name: "Statistics" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Statistics" })).toBeVisible();
  });
});
