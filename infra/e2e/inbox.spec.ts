// cSpell:ignore simonwillison jvns theverge martinfowler danluu lobste overreacted kasia nowak unscored
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Inbox - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("shows the inbox empty state", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Inbox");
    await expect(page.getByText("Inbox zero")).toBeVisible();
    await expect(
      page.getByText("Paste a URL above, or add an RSS source and new articles land here"),
    ).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(0);
  });

  test("disables adding an article until the url is typed", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");

    await expect(page.getByRole("button", { name: "Add", exact: true })).toBeEnabled();
  });

  test("clears the article url", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("button", { name: "Clear" })).toBeHidden();

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");
    await page.getByRole("button", { name: "Clear" }).click();

    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("");
    await expect(page.getByRole("button", { name: "Clear" })).toBeHidden();
  });

  test("rejects an invalid article url", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("textbox", { name: "Article URL" }).fill("not-a-url");

    await expect(
      page.getByRole("textbox", { name: "Article URL" }).and(page.locator(":invalid")),
    ).toHaveCount(1);

    await page.reload();

    await expect(page.getByText("Inbox zero")).toBeVisible();
  });
});

test.describe("Inbox - procrastinator", () => {
  test.use({ storageState: ".auth/procrastinator.json" });

  test("shows the unread count", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 }).getByText("9", { exact: true })).toBeVisible();
    await expect(page.getByText("Inbox zero")).toBeHidden();
  });

  test("lists the unread articles by the newest first", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /Vector search in SQLite is now good enough for most side projects/,
      /How DNS TTLs actually work/,
      /Apple cuts the Vision Pro price again as sales stall/,
      /Event sourcing in practice, a decade later/,
      /https:\/\/danluu\.com\/slow-websites-2026\//,
      /Why I stopped using ORMs/,
      /The euro zone's quiet recovery/,
      /The two Reacts/,
      /Notes on a very long URL/,
    ]);
  });

  test("shows the interest of every article", async ({ page }) => {
    const likely = page.getByRole("main").getByRole("listitem").filter({ hasText: "Vector search" });
    const likelyThreshold = page.getByRole("main").getByRole("listitem").filter({ hasText: "How DNS TTLs" });
    const maybe = page.getByRole("main").getByRole("listitem").filter({ hasText: "Event sourcing" });
    const maybeThreshold = page.getByRole("main").getByRole("listitem").filter({ hasText: "ORMs" });
    const unlikely = page.getByRole("main").getByRole("listitem").filter({ hasText: "Apple cuts" });
    const belowMaybe = page.getByRole("main").getByRole("listitem").filter({ hasText: "euro zone" });
    const unscored = page.getByRole("main").getByRole("listitem").filter({ hasText: "danluu.com" });

    await page.goto("/");

    await expect(likely).toHaveAttribute("title", "Likely interesting");
    await expect(likelyThreshold).toHaveAttribute("title", "Likely interesting");
    await expect(maybe).toHaveAttribute("title", "Maybe interesting");
    await expect(maybeThreshold).toHaveAttribute("title", "Maybe interesting");
    await expect(unlikely).toHaveAttribute("title", "Unlikely interesting");
    await expect(belowMaybe).toHaveAttribute("title", "Unlikely interesting");
    await expect(unscored).toHaveAttribute("title", "Not scored yet");
  });

  test("shows a complete article", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "Vector search" });
    const url = "https://simonwillison.net/2026/Oct/22/sqlite-vectors/";

    await page.goto("/");

    await expect(
      row.getByRole("link", { name: "Vector search in SQLite is now good enough for most side projects" }),
    ).toHaveAttribute("href", url);
    await expect(row.getByText("Notes on sqlite-vec 0.3")).toBeVisible();
    await expect(row.getByRole("link", { name: url, exact: true })).toHaveAttribute("href", url);
    await expect(row.getByRole("link", { name: "Open homepage" })).toHaveAttribute(
      "href",
      "https://simonwillison.net",
    );
    await expect(row.getByText("6 min", { exact: true })).toBeVisible();
    await expect(row.getByRole("time")).toBeVisible();
    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toHaveAttribute(
      "href",
      `/sources/${fixtures.procrastinator.source.id}`,
    );
    await expect(row.getByRole("button", { name: "Add simonwillison.net to sources" })).toBeVisible();
    await expect(row.getByRole("button", { name: "Mark as read" })).toBeVisible();
    await expect(row.getByRole("button", { name: "Dismiss" })).toBeVisible();
  });

  test("shows an article without metadata", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "danluu.com" });
    const url = "https://danluu.com/slow-websites-2026/";

    await page.goto("/");

    await expect(row.getByRole("link", { name: url, exact: true })).toHaveAttribute("href", url);
    await expect(row.getByRole("link")).toHaveCount(3);
    await expect(row.getByRole("link", { name: "Open homepage" })).toHaveAttribute(
      "href",
      "https://danluu.com",
    );
    await expect(row.getByRole("button", { name: "Add danluu.com to sources" })).toBeVisible();
    await expect(row.getByText("– min", { exact: true })).toBeVisible();
    await expect(row.getByRole("time")).toBeVisible();
  });

  test("shows an article without a description", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "The two Reacts" });

    await page.goto("/");

    await expect(row.getByRole("link", { name: "The two Reacts" })).toBeVisible();
    await expect(row.getByRole("paragraph")).toHaveCount(0);
    await expect(row.getByText("14 min", { exact: true })).toBeVisible();
  });

  test("shows an article without a reading time", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "euro zone" });

    await page.goto("/");

    await expect(row.getByText("– min", { exact: true })).toBeVisible();
  });

  test("shows a manually added article", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "Apple cuts" });

    await page.goto("/");

    await expect(row.getByText("Manual", { exact: true })).toBeVisible();
    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toBeHidden();
    await expect(row.getByRole("button", { name: "Add www.theverge.com to sources" })).toBeVisible();
  });

  test("hides adding to sources for an article from the same site as its source", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "ORMs" });

    await page.goto("/");

    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toBeVisible();
    await expect(row.getByRole("button", { name: "Add lobste.rs to sources" })).toBeHidden();
  });

  test("opens the source of an article", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "Vector search" });

    await page.goto("/");

    await row.getByRole("link", { name: "lobste.rs", exact: true }).click();

    await expect(page).toHaveURL(`/sources/${fixtures.procrastinator.source.id}`);
  });
});
