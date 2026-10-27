import { expect, test } from "./test";

test.describe("Shortcuts - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("toggles the shortcuts help", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+?");

    const help = page.getByRole("dialog", { name: "Keyboard shortcuts" });

    await expect(help).toBeVisible();
    await expect(help.getByText("Global")).toBeVisible();
    await expect(help.getByRole("heading", { name: "Inbox", exact: true })).toBeVisible();
    await expect(help.getByText("Shift+A", { exact: true })).toBeVisible();
    await expect(help.getByText("n", { exact: true })).toBeVisible();
    await expect(help.getByText("g i", { exact: true })).toBeVisible();
    await expect(help.getByText("g a", { exact: true })).toBeVisible();
    await expect(help.getByText("g s", { exact: true })).toBeVisible();
    await expect(help.getByText("g p", { exact: true })).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(help).toBeHidden();
  });

  test("opens the shortcuts help with the button", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Show keyboard shortcuts" }).click();

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();

    await page
      .getByRole("dialog", { name: "Keyboard shortcuts" })
      .getByRole("button", { name: "Close" })
      .click();

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden();
  });

  test("goes to inbox", async ({ page }) => {
    await page.goto("/archive");

    await page.keyboard.press("g");
    await page.keyboard.press("i");

    await expect(page).toHaveURL("/");
  });

  test("goes to archive", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("g");
    await page.keyboard.press("a");

    await expect(page).toHaveURL("/archive");
  });

  test("goes to sources", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("g");
    await page.keyboard.press("s");

    await expect(page).toHaveURL("/sources");
  });

  test("goes to profile", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("g");
    await page.keyboard.press("p");

    await expect(page).toHaveURL("/profile");
  });

  test("focuses the add article input", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+A");

    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeFocused();
  });

  test("focuses the archive search", async ({ page }) => {
    await page.goto("/archive");

    await page.keyboard.press("/");

    await expect(page.getByRole("searchbox", { name: "Search archive" })).toBeFocused();
  });

  test("focuses the add source input", async ({ page }) => {
    await page.goto("/sources");

    await page.keyboard.press("Shift+A");

    await expect(page.getByRole("textbox", { name: "Feed URL" })).toBeFocused();
  });

  test("focuses the sources search", async ({ page }) => {
    await page.goto("/sources");

    await page.keyboard.press("/");

    await expect(page.getByRole("searchbox", { name: "Search sources" })).toBeFocused();
  });

  test("focuses the title blacklist add input", async ({ page }) => {
    await page.goto("/profile");

    await page.keyboard.press("Shift+A");

    await expect(page.getByRole("textbox", { name: "Title blacklist" })).toBeFocused();
  });
});

test.describe("Shortcuts - procrastinator", () => {
  test.use({ storageState: ".auth/procrastinator.json" });

  test("starts the newspaper", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("n");

    await expect(page.getByText("Select up to 5 articles for your Kindle")).toBeVisible();
    await expect(page.getByRole("button", { name: "Newspaper", exact: true })).toBeHidden();
  });
});
