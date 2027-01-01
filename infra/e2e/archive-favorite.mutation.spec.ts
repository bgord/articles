import { expect, test } from "./test";

test.describe("Archive - reader-mutation", () => {
  test.use({ storageState: ".auth/reader-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("adds an article to the favorites", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://jvns.ca/posts/1", exact: true });

    await page.goto("/archive");

    await row.getByRole("button", { name: "Favorite", pressed: false }).click();

    await expect(row.getByRole("button", { name: "Favorite", pressed: true })).toBeVisible();

    await page.reload();
    await page.mouse.move(0, 0);

    await expect(row.getByRole("button", { name: "Favorite", pressed: true })).toHaveCSS("opacity", "1");
    await expect(row.getByRole("button", { name: "Restore to inbox" })).toHaveCSS("opacity", "0");
  });

  test("filters the archive by the favorites", async ({ page }) => {
    const filter = page.getByRole("button", { name: "Favorites", exact: true });

    await page.goto("/archive");

    await filter.click();

    await expect(page).toHaveURL("/archive?favorite=true");
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("heading", { level: 1, name: "Archive 1", exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem").first()).toHaveAccessibleName(
      "https://jvns.ca/posts/1",
    );
  });

  test("shows the favorites in the statistics", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("button", { name: "Statistics" }).click();

    await expect(page.getByRole("dialog", { name: "Statistics" }).getByRole("definition").last()).toHaveText(
      "1",
    );
  });

  test("removes an article from the favorites", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://jvns.ca/posts/1", exact: true });

    await page.goto("/archive?favorite=true");

    await row.getByRole("button", { name: "Favorite", pressed: true }).click();

    await expect(row).toBeHidden();
    await expect(page.getByText("No articles match", { exact: true })).toBeVisible();

    await page.goto("/archive");

    await expect(row.getByRole("button", { name: "Favorite", pressed: false })).toBeVisible();
  });

  test("toggles the favorite with the keyboard", async ({ page }) => {
    const first = page.getByRole("main").getByRole("listitem").first();

    await page.goto("/archive");

    await page.keyboard.press("j");
    await page.keyboard.press("l");

    await expect(first.getByRole("button", { name: "Favorite", pressed: true })).toBeVisible();

    await page.keyboard.press("l");

    await expect(first.getByRole("button", { name: "Favorite", pressed: false })).toBeVisible();
  });
});
