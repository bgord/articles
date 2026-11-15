/* cSpell:disable */
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Sources - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("shows the sources empty state", async ({ page }) => {
    await page.goto("/sources");

    await expect(page).toHaveTitle("Sources - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "Sources", exact: true })).toBeVisible();
    await expect(page.getByText("No sources yet", { exact: true })).toBeVisible();
    await expect(page.getByText("Add an RSS or Atom feed", { exact: true })).toBeVisible();
    await expect(page.getByRole("searchbox", { name: "Search sources" })).toBeHidden();
    await expect(page.getByRole("combobox", { name: "Sort" })).toBeHidden();
  });

  test("disables adding a source until the feed url is typed", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add source" });

    await page.goto("/sources");
    await page.getByRole("main").getByRole("button", { name: "Add", exact: true }).click();

    await expect(dialog.getByRole("button", { name: "Add", exact: true })).toBeDisabled();

    await dialog.getByRole("textbox", { name: "Feed URL" }).fill("https://example.com/feed.xml");

    await expect(dialog.getByRole("button", { name: "Add", exact: true })).toBeEnabled();
  });

  test("rejects an invalid feed url", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add source" });

    await page.goto("/sources");
    await page.getByRole("main").getByRole("button", { name: "Add", exact: true }).click();

    await dialog.getByRole("textbox", { name: "Feed URL" }).fill("not-a-url");

    await expect(dialog.getByRole("textbox", { name: "Feed URL" }).and(page.locator(":invalid"))).toHaveCount(
      1,
    );

    await page.reload();

    await expect(page.getByText("No sources yet", { exact: true })).toBeVisible();
  });

  test("rejects adding a url without a feed", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add source" });

    await page.goto("/sources");
    await page.route("**/api/sources/add", (route) =>
      route.fulfill({ status: 400, json: { message: "source.url.unresolvable" } }),
    );
    await page.getByRole("main").getByRole("button", { name: "Add", exact: true }).click();

    await dialog.getByRole("textbox", { name: "Feed URL" }).fill("https://example.com");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("No feed found at this URL", { exact: true })).toBeVisible();
  });

  test("shows an error when the source cannot be added", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add source" });

    await page.goto("/sources");
    await page.route("**/api/sources/add", (route) => route.fulfill({ status: 500 }));
    await page.getByRole("main").getByRole("button", { name: "Add", exact: true }).click();

    await dialog.getByRole("textbox", { name: "Feed URL" }).fill("https://example.com/feed.xml");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Could not add the source", { exact: true })).toBeVisible();
  });

  test("clears the add source dialog when cancelled and reopened", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add source" });

    await page.goto("/sources");
    await page.route("**/api/sources/add", (route) => route.fulfill({ status: 500 }));
    await page.getByRole("main").getByRole("button", { name: "Add", exact: true }).click();
    await dialog.getByRole("textbox", { name: "Feed URL" }).fill("https://example.com/feed.xml");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();

    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();

    await expect(dialog).toBeHidden();

    await page.getByRole("main").getByRole("button", { name: "Add", exact: true }).click();

    await expect(dialog.getByRole("textbox", { name: "Feed URL" })).toHaveValue("");
    await expect(dialog.getByText("Could not add the source", { exact: true })).toBeHidden();
  });
});

test.describe("Sources - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("lists the failing sources first, then by the lowest quality", async ({ page }) => {
    await page.goto("/sources");

    await expect(page.getByRole("combobox", { name: "Sort" })).toHaveValue("quality_lowest");
    await expect(page.getByRole("heading", { level: 1, name: "Sources 7", exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /danluu\.com/,
      /theverge\.com/,
      /example-company-with-a-very-long-domain-name\.com/,
      /lobste\.rs/,
      /simonwillison\.net/,
      /jvns\.ca/,
      /overreacted\.io/,
    ]);
  });

  test("shows the source icon", async ({ page }) => {
    const mixed = page.getByRole("listitem", { name: fixtures.reader.sources.mixed.url, exact: true });
    const healthy = page.getByRole("listitem", { name: fixtures.reader.sources.healthy.url, exact: true });

    await page.goto("/sources");

    await expect(mixed.getByRole("presentation")).toHaveAttribute(
      "src",
      `/api/sources/${fixtures.reader.sources.mixed.id}/icon`,
    );
    await expect(mixed.getByRole("presentation")).toHaveJSProperty("naturalWidth", 16);
    await expect(mixed.getByText("L", { exact: true })).toBeHidden();
    await expect(healthy.getByRole("presentation")).toHaveCount(0);
    await expect(healthy.getByText("S", { exact: true })).toBeVisible();
  });

  test("shows the source quality", async ({ page }) => {
    const alarm = page.getByRole("listitem", { name: fixtures.reader.sources.alarm.url, exact: true });
    const longUrl = page.getByRole("listitem", { name: fixtures.reader.sources.longUrl.url, exact: true });
    const mixed = page.getByRole("listitem", { name: fixtures.reader.sources.mixed.url, exact: true });
    const healthy = page.getByRole("listitem", { name: fixtures.reader.sources.healthy.url, exact: true });
    const sparse = page.getByRole("listitem", { name: fixtures.reader.sources.sparse.url, exact: true });
    const silent = page.getByRole("listitem", { name: fixtures.reader.sources.silent.url, exact: true });
    const fresh = page.getByRole("listitem", { name: fixtures.reader.sources.fresh.url, exact: true });

    await page.goto("/sources");

    await expect(alarm.getByRole("img", { name: "0% of articles kept", exact: true })).toBeVisible();
    await expect(alarm.getByRole("img", { name: "Never kept", exact: true })).toBeVisible();
    await expect(longUrl.getByRole("img", { name: "20% of articles kept", exact: true })).toBeVisible();
    await expect(mixed.getByRole("img", { name: "75% of articles kept", exact: true })).toBeVisible();
    await expect(healthy.getByRole("img", { name: "75% of articles kept", exact: true })).toBeVisible();
    await expect(sparse.getByRole("img", { name: "100% of articles kept", exact: true })).toBeVisible();
    await expect(silent.getByRole("img", { name: "100% of articles kept", exact: true })).toBeVisible();
    await expect(fresh.getByRole("img", { name: "Too few articles to rate", exact: true })).toBeVisible();
  });

  test("shows the source cadence", async ({ page }) => {
    const mixed = page.getByRole("listitem", { name: fixtures.reader.sources.mixed.url, exact: true });
    const healthy = page.getByRole("listitem", { name: fixtures.reader.sources.healthy.url, exact: true });
    const alarm = page.getByRole("listitem", { name: fixtures.reader.sources.alarm.url, exact: true });
    const longUrl = page.getByRole("listitem", { name: fixtures.reader.sources.longUrl.url, exact: true });
    const sparse = page.getByRole("listitem", { name: fixtures.reader.sources.sparse.url, exact: true });
    const silent = page.getByRole("listitem", { name: fixtures.reader.sources.silent.url, exact: true });
    const fresh = page.getByRole("listitem", { name: fixtures.reader.sources.fresh.url, exact: true });

    await page.goto("/sources");

    await expect(mixed.getByText("Several a day", { exact: true })).toBeVisible();
    await expect(healthy.getByText("Daily", { exact: true })).toBeVisible();
    await expect(alarm.getByText("A few a week", { exact: true })).toBeVisible();
    await expect(longUrl.getByText("Weekly", { exact: true })).toBeVisible();
    await expect(sparse.getByText("Occasionally", { exact: true })).toBeVisible();
    await expect(silent.getByText("None in 30 days", { exact: true })).toBeVisible();
    await expect(fresh.getByText("No articles yet", { exact: true })).toBeVisible();
    await expect(mixed.getByText("90 articles in the last 30 days", { exact: true })).toBeVisible();
    await expect(sparse.getByText("1 article in the last 30 days", { exact: true })).toBeVisible();
  });

  test("shows when the last article was added", async ({ page }) => {
    const mixed = page.getByRole("listitem", { name: fixtures.reader.sources.mixed.url, exact: true });
    const silent = page.getByRole("listitem", { name: fixtures.reader.sources.silent.url, exact: true });
    const fresh = page.getByRole("listitem", { name: fixtures.reader.sources.fresh.url, exact: true });

    await page.goto("/sources");

    await expect(mixed.getByRole("time")).toBeVisible();
    await expect(silent.getByRole("time")).toBeVisible();
    await expect(fresh.getByRole("time")).toBeHidden();
  });

  test("marks the avatar of the failing sources", async ({ page }) => {
    const failing = page.getByRole("listitem", { name: fixtures.reader.sources.silent.url, exact: true });
    const recent = page.getByRole("listitem", { name: fixtures.reader.sources.sparse.url, exact: true });
    const alarm = page.getByRole("listitem", { name: fixtures.reader.sources.alarm.url, exact: true });

    await page.goto("/sources");

    await expect(failing.getByRole("img", { name: "Feed failing", exact: true })).toBeVisible();
    await expect(recent.getByRole("img", { name: "Feed failing", exact: true })).toBeHidden();
    await expect(alarm.getByRole("img", { name: "Feed failing", exact: true })).toBeHidden();
  });

  test("marks the avatar of the clickbait-heavy sources", async ({ page }) => {
    const alarm = page.getByRole("listitem", { name: fixtures.reader.sources.alarm.url, exact: true });
    const mixed = page.getByRole("listitem", { name: fixtures.reader.sources.mixed.url, exact: true });

    await page.goto("/sources");

    await expect(alarm.getByRole("img", { name: "Mostly clickbait", exact: true })).toBeVisible();
    await expect(mixed.getByRole("img", { name: "Mostly clickbait", exact: true })).toBeHidden();
  });

  test("sorts the sources by the highest quality first", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("combobox", { name: "Sort" }).selectOption("quality_highest");

    await expect(page).toHaveURL("/sources?sort=quality_highest");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /jvns\.ca/,
      /danluu\.com/,
      /lobste\.rs/,
      /simonwillison\.net/,
      /example-company-with-a-very-long-domain-name\.com/,
      /theverge\.com/,
      /overreacted\.io/,
    ]);
  });

  test("sorts the sources by the highest activity first", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("combobox", { name: "Sort" }).selectOption("activity_highest");

    await expect(page).toHaveURL("/sources?sort=activity_highest");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /lobste\.rs/,
      /simonwillison\.net/,
      /theverge\.com/,
      /example-company-with-a-very-long-domain-name\.com/,
      /jvns\.ca/,
      /danluu\.com/,
      /overreacted\.io/,
    ]);
  });

  test("sorts the sources by the lowest activity first", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("combobox", { name: "Sort" }).selectOption("activity_lowest");

    await expect(page).toHaveURL("/sources?sort=activity_lowest");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /danluu\.com/,
      /overreacted\.io/,
      /jvns\.ca/,
      /example-company-with-a-very-long-domain-name\.com/,
      /theverge\.com/,
      /simonwillison\.net/,
      /lobste\.rs/,
    ]);
  });

  test("sorts the sources by name from A to Z", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("combobox", { name: "Sort" }).selectOption("name_a_z");

    await expect(page).toHaveURL("/sources?sort=name_a_z");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /danluu\.com/,
      /example-company-with-a-very-long-domain-name\.com/,
      /jvns\.ca/,
      /lobste\.rs/,
      /overreacted\.io/,
      /simonwillison\.net/,
      /theverge\.com/,
    ]);
  });

  test("sorts the sources by name from Z to A", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("combobox", { name: "Sort" }).selectOption("name_z_a");

    await expect(page).toHaveURL("/sources?sort=name_z_a");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /theverge\.com/,
      /simonwillison\.net/,
      /overreacted\.io/,
      /lobste\.rs/,
      /jvns\.ca/,
      /example-company-with-a-very-long-domain-name\.com/,
      /danluu\.com/,
    ]);
  });

  test("falls back to the lowest quality first for an invalid sort", async ({ page }) => {
    await page.goto("/sources?sort=no-such-sort");

    await expect(page.getByRole("combobox", { name: "Sort" })).toHaveValue("quality_lowest");
  });

  test("drops the sort from the url for the lowest quality first", async ({ page }) => {
    await page.goto("/sources?sort=name_a_z");

    await page.getByRole("combobox", { name: "Sort" }).selectOption("quality_lowest");

    await expect(page).toHaveURL("/sources");
    await expect(page.getByRole("combobox", { name: "Sort" })).toHaveValue("quality_lowest");
  });

  test("searches the sources by address and clears the search", async ({ page }) => {
    await page.goto("/sources");

    await expect(page.getByRole("search").getByRole("button", { name: "Clear" })).toBeHidden();

    await page.getByRole("searchbox", { name: "Search sources" }).fill("lobste");

    await expect(page).toHaveURL("/sources?query=lobste");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([/lobste\.rs/]);

    await page.getByRole("search").getByRole("button", { name: "Clear" }).click();

    await expect(page).toHaveURL("/sources");
    await expect(page.getByRole("searchbox", { name: "Search sources" })).toHaveValue("");
    await expect(page.getByRole("heading", { level: 1, name: "Sources 7", exact: true })).toBeVisible();
  });

  test("searches the sources by title", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("searchbox", { name: "Search sources" }).fill("weblog");

    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([/simonwillison\.net/]);
  });

  test("shows the source title", async ({ page }) => {
    const healthy = page.getByRole("listitem", { name: fixtures.reader.sources.healthy.url, exact: true });

    await page.goto("/sources");

    await expect(healthy.getByText("Simon Willison's Weblog", { exact: true })).toBeVisible();
    await expect(healthy.getByText("simonwillison.net/atom/everything/", { exact: true })).toBeVisible();
  });

  test("keeps the search and the sort from the url", async ({ page }) => {
    await page.goto("/sources?sort=name_z_a&query=.com");

    await expect(page.getByRole("searchbox", { name: "Search sources" })).toHaveValue(".com");
    await expect(page.getByRole("combobox", { name: "Sort" })).toHaveValue("name_z_a");
    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /theverge\.com/,
      /example-company-with-a-very-long-domain-name\.com/,
      /danluu\.com/,
    ]);
  });

  test("shows no sources when the search matches none", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("searchbox", { name: "Search sources" }).fill("no-such-source");

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(0);
    await expect(page.getByText("No sources yet", { exact: true })).toBeHidden();
  });

  test("rejects adding an already added source", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Add source" });

    await page.goto("/sources");
    await page.getByRole("main").getByRole("button", { name: "Add", exact: true }).click();

    await dialog.getByRole("textbox", { name: "Feed URL" }).fill("https://lobste.rs/rss");
    await dialog.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Source already added", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { level: 1, name: "Sources 7", exact: true })).toBeVisible();
  });

  test("keeps the source when removing is cancelled", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("button", { name: "Remove lobste.rs" }).click();

    await expect(page.getByRole("dialog", { name: "Remove source" })).toHaveAccessibleDescription(
      "Existing articles stay.",
    );
    await expect(
      page.getByRole("dialog", { name: "Remove source" }).getByText("Cannot be undone", { exact: true }),
    ).toBeVisible();

    await page.getByRole("dialog", { name: "Remove source" }).getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByRole("dialog", { name: "Remove source" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Remove lobste.rs" })).toBeVisible();
  });

  test("shows the error when removing the source fails", async ({ page }) => {
    await page.route("**/api/sources/*/remove", (route) => route.fulfill({ status: 500 }));
    await page.goto("/sources");

    await page.getByRole("button", { name: "Remove lobste.rs" }).click();
    await page
      .getByRole("dialog", { name: "Remove source" })
      .getByRole("button", { name: "Remove", exact: true })
      .click();

    await expect(page.getByText("Could not remove the source", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Remove lobste.rs" })).toBeVisible();
  });

  test("pluralizes the counts in Polish", async ({ page, context, baseURL }) => {
    const sparse = page.getByRole("listitem", { name: fixtures.reader.sources.sparse.url, exact: true });
    const healthy = page.getByRole("listitem", { name: fixtures.reader.sources.healthy.url, exact: true });
    const mixed = page.getByRole("listitem", { name: fixtures.reader.sources.mixed.url, exact: true });
    const silent = page.getByRole("listitem", { name: fixtures.reader.sources.silent.url, exact: true });

    await context.addCookies([{ name: "language", value: "pl", url: baseURL }]);
    await page.goto("/sources");

    await expect(page.getByRole("heading", { level: 1, name: "Źródła 7", exact: true })).toBeVisible();
    await expect(sparse.getByText("1 artykuł w ostatnich 30 dniach", { exact: true })).toBeVisible();
    await expect(healthy.getByText("32 artykuły w ostatnich 30 dniach", { exact: true })).toBeVisible();
    await expect(mixed.getByText("90 artykułów w ostatnich 30 dniach", { exact: true })).toBeVisible();
    await expect(silent.getByText("Brak w 30 dni", { exact: true })).toBeVisible();
    await expect(silent.getByRole("img", { name: "Kanał nie działa", exact: true })).toBeVisible();
  });
});
