// cSpell:ignore lobste jvns danluu theverge overreacted Zachowano Częstotliwość artykuł artykułu artykuły artykułów ostatnich dniach Brak ciągu
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Source - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("opens the source from the list and goes back", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("link", { name: fixtures.reader.sources.mixed.url, exact: true }).click();

    await expect(page).toHaveURL(`/sources/${fixtures.reader.sources.mixed.id}`);
    await expect(page).toHaveTitle("lobste.rs - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "lobste.rs" })).toBeVisible();

    await page.getByRole("link", { name: "Back" }).click();

    await expect(page).toHaveURL("/sources");
    await expect(page.getByRole("heading", { level: 1, name: "Sources 7", exact: true })).toBeVisible();
  });

  test("shows the source address", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.longUrl.id}`);

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "engineering.example-company-with-a-very-long-domain-name.com",
      }),
    ).toBeVisible();
    await expect(
      page.getByText("/blog/category/distributed-systems/feed.xml", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: "Remove engineering.example-company-with-a-very-long-domain-name.com",
        exact: true,
      }),
    ).toBeVisible();
  });

  test("shows the source quality", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(page.getByRole("img", { name: "75% of articles kept", exact: true })).toBeVisible();
    await expect(page.getByText("75%", { exact: true })).toBeVisible();
    await expect(page.getByText("60 of 80 articles kept in the last 90 days", { exact: true })).toBeVisible();
    await expect(page.getByText("You never keep articles from this source", { exact: true })).toBeHidden();
    await expect(
      page.getByText("Most articles from this source are clickbait", { exact: true }),
    ).toBeHidden();
  });

  test("pluralizes the source quality for a single article", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    await expect(page.getByText("1 of 1 article kept in the last 90 days", { exact: true })).toBeVisible();
  });

  test("shows the alarm for a source with no kept articles", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.alarm.id}`);

    await expect(page.getByRole("img", { name: "0% of articles kept", exact: true })).toBeVisible();
    await expect(
      page.getByRole("img", { name: "You never keep articles from this source", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("0%", { exact: true })).toBeVisible();
    await expect(page.getByText("0 of 10 articles kept in the last 90 days", { exact: true })).toBeVisible();
    await expect(page.getByText("You never keep articles from this source", { exact: true })).toBeVisible();
    await expect(page.getByText("The feed has been failing to load since")).toBeHidden();
  });

  test("shows the alarm for a clickbait-heavy source", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.alarm.id}`);

    await expect(page.getByRole("img", { name: "Mostly clickbait", exact: true })).toBeVisible();
    await expect(
      page.getByText("Most articles from this source are clickbait", { exact: true }),
    ).toBeVisible();
  });

  test("shows the alarm for a failing source", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.silent.id}`);

    await expect(page.getByRole("alert")).toContainText("The feed has been failing to load since");
    await expect(page.getByRole("alert")).toContainText("timeout.cancellable.exceeded");
    await expect(page.getByText("You never keep articles from this source", { exact: true })).toBeHidden();
    await expect(page.getByRole("img", { name: "Feed failing", exact: true })).toBeVisible();
  });

  test("hides the alarm for a source failing for less than a day", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    await expect(page.getByText("The feed has been failing to load since")).toBeHidden();
  });

  test("shows a source that is not rated yet", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(
      page.getByRole("img", { name: "Not enough articles yet to rate this source", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("—", { exact: true })).toHaveCount(3);
    await expect(
      page.getByText("Not enough articles in the last 90 days to rate this source", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("You never keep articles from this source", { exact: true })).toBeHidden();
  });

  test("shows the source cadence", async ({ page }) => {
    const cadence = page.getByRole("listitem", { name: "Cadence" });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(cadence.getByText("Several a day", { exact: true })).toBeVisible();
    await expect(cadence.getByText("90 articles in the last 30 days", { exact: true })).toBeVisible();
  });

  test("shows the cadence of a silent source", async ({ page }) => {
    const cadence = page.getByRole("listitem", { name: "Cadence" });

    await page.goto(`/sources/${fixtures.reader.sources.silent.id}`);

    await expect(cadence.getByText("None in 30 days", { exact: true })).toBeVisible();
    await expect(cadence.getByText("No articles in the last 30 days", { exact: true })).toBeVisible();
  });

  test("shows the cadence of a source with no articles", async ({ page }) => {
    const cadence = page.getByRole("listitem", { name: "Cadence" });

    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(cadence.getByText("No articles yet", { exact: true })).toBeVisible();
    await expect(cadence.getByText("Waiting for the first article", { exact: true })).toBeVisible();
  });

  test("shows the source clickbait share", async ({ page }) => {
    const clickbait = page.getByRole("listitem", { name: "Clickbait" });

    await page.goto(`/sources/${fixtures.reader.sources.alarm.id}`);

    await expect(clickbait.getByText("60%", { exact: true })).toBeVisible();
    await expect(clickbait.getByText("6 of 10 articles in the last 90 days", { exact: true })).toBeVisible();
  });

  test("shows no clickbait share for a source with no assessed articles", async ({ page }) => {
    const clickbait = page.getByRole("listitem", { name: "Clickbait" });

    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(clickbait.getByText("—", { exact: true })).toBeVisible();
    await expect(
      clickbait.getByText("No articles assessed in the last 90 days", { exact: true }),
    ).toBeVisible();
  });

  test("shows when the last article was added", async ({ page }) => {
    const lastArticle = page.getByRole("listitem", { name: "Last article" });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(lastArticle.getByRole("time")).toBeVisible();
    await expect(lastArticle.getByText("Nothing fetched yet", { exact: true })).toBeHidden();
  });

  test("shows no last article for a source with no articles", async ({ page }) => {
    const lastArticle = page.getByRole("listitem", { name: "Last article" });

    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(lastArticle.getByText("—", { exact: true })).toBeVisible();
    await expect(lastArticle.getByText("Nothing fetched yet", { exact: true })).toBeVisible();
    await expect(lastArticle.getByRole("time")).toBeHidden();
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
      "https://danluu.com/posts/1",
      "https://danluu.com/posts/2",
      "https://danluu.com/posts/3",
    ]);
    await expect(page.getByText("No articles yet", { exact: true })).toBeHidden();
  });

  test("opens an article in a new tab", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    const article = page.getByRole("link", { name: "https://jvns.ca/posts/1", exact: true });

    await expect(article).toHaveAttribute("href", "https://jvns.ca/posts/1");
    await expect(article).toHaveAttribute("target", "_blank");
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
    ).toHaveText("https://lobste.rs/posts/21");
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

    await expect(page.getByText("Could not load more articles", { exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Articles", exact: true }).getByRole("link")).toHaveCount(20);
  });

  test("shows the empty state for a source with no articles", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.fresh.id}`);

    await expect(
      page.getByText("New articles from this feed will show up here and in your unread list", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Articles" })).toBeHidden();
  });

  test("keeps the source when removing is cancelled", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await page.getByRole("button", { name: "Remove lobste.rs" }).click();

    await expect(page.getByRole("dialog", { name: "Remove source" })).toHaveAccessibleDescription(
      "Removing lobste.rs stops fetching new articles. Articles already added are kept.",
    );

    await page.getByRole("dialog", { name: "Remove source" }).getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByRole("dialog", { name: "Remove source" })).toBeHidden();
    await expect(page).toHaveURL(`/sources/${fixtures.reader.sources.mixed.id}`);
    await expect(page.getByRole("heading", { level: 1, name: "lobste.rs" })).toBeVisible();
  });

  test("shows the error when removing the source fails", async ({ page }) => {
    await page.route("**/api/sources/*/remove", (route) => route.fulfill({ status: 500 }));
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await page.getByRole("button", { name: "Remove lobste.rs" }).click();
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
      page.getByText("Zachowano 3 z 3 artykułów w ciągu ostatnich 90 dni", { exact: true }),
    ).toBeVisible();
    await expect(cadence.getByText("Brak w 30 dni", { exact: true })).toBeVisible();
    await expect(cadence.getByText("Brak artykułów w ciągu ostatnich 30 dni", { exact: true })).toBeVisible();

    await page.goto(`/sources/${fixtures.reader.sources.sparse.id}`);

    await expect(
      page.getByText("Zachowano 1 z 1 artykułu w ciągu ostatnich 90 dni", { exact: true }),
    ).toBeVisible();
    await expect(cadence.getByText("1 artykuł w ostatnich 30 dniach", { exact: true })).toBeVisible();
  });
});
