// cSpell:ignore simonwillison jvns theverge
import { expect, test } from "./test";

test.describe("Inbox - procrastinator-mutation", () => {
  test.use({ storageState: ".auth/procrastinator-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("marks an article as read", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "Vector search" });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("8", { exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("8", { exact: true })).toBeVisible();
  });

  test("dismisses an article", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "How DNS TTLs" });

    await page.goto("/");

    await row.getByRole("button", { name: "Dismiss" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("7", { exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("7", { exact: true })).toBeVisible();
  });

  test("adds an article", async ({ page }) => {
    const row = page
      .getByRole("main")
      .getByRole("listitem")
      .filter({ hasText: "https://example.com/inbox-article" });

    await page.goto("/");

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/inbox-article");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(row.getByText("Manual", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem").first()).toHaveText(
      /https:\/\/example\.com\/inbox-article/,
    );
    await expect(page.getByRole("heading", { level: 1 }).getByText("8", { exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("");

    await page.reload();

    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 }).getByText("8", { exact: true })).toBeVisible();
  });

  test("rejects adding an article already in the inbox", async ({ page }) => {
    await page.goto("/");

    await page
      .getByRole("textbox", { name: "Article URL" })
      .fill("https://www.economist.com/finance-and-economics/2026/10/20/the-euro-zones-quiet-recovery");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Could not add the article")).toBeVisible();

    await page.getByRole("button", { name: "Clear" }).click();

    await expect(page.getByText("Could not add the article")).toBeHidden();

    await page.reload();

    await expect(page.getByRole("heading", { level: 1 }).getByText("8", { exact: true })).toBeVisible();
  });

  test("adds the site of an article to sources", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "Apple cuts" });

    await page.goto("/");

    await row.getByRole("button", { name: "Add www.theverge.com to sources" }).click();

    await expect(row.getByText("www.theverge.com added to sources")).toBeVisible();
    await expect(row.getByRole("button", { name: "Add www.theverge.com to sources" })).toBeHidden();

    await page.goto("/sources");

    await expect(page.getByRole("button", { name: "Remove theverge.com" })).toBeVisible();
  });

  test("rejects adding the same site to sources again", async ({ page }) => {
    const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "Apple cuts" });

    await page.goto("/");

    await row.getByRole("button", { name: "Add www.theverge.com to sources" }).click();

    await expect(row.getByText("Could not add www.theverge.com to sources")).toBeVisible();
    await expect(row.getByRole("button", { name: "Add www.theverge.com to sources" })).toBeVisible();
  });

  test("sends a newspaper", async ({ page }) => {
    const first = page.getByRole("main").getByRole("listitem").filter({ hasText: "Event sourcing" });
    const second = page.getByRole("main").getByRole("listitem").filter({ hasText: "The two Reacts" });

    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await first.click();
    await second.click();
    await page.getByRole("button", { name: "Send", exact: true }).click();

    await expect(page.getByText("Newspaper scheduled")).toBeVisible();
    await expect(first).toBeHidden();
    await expect(second).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("6", { exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeVisible();

    await page.getByRole("button", { name: "Close" }).click();

    await expect(page.getByText("Newspaper scheduled")).toBeHidden();
  });
});
