import { expect, test } from "./test";

test.describe("Archive - reader-archive-mutation", () => {
  test.use({ storageState: ".auth/reader-archive-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("restores a dismissed article to the inbox", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "https://engineering.example-company-with-a-very-long-domain-name.com/posts/2",
      exact: true,
    });

    await page.goto("/archive");

    await row.getByRole("button", { name: "Restore to inbox" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Archive 4", exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Archive 4", exact: true })).toBeVisible();

    await page.goto("/");

    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 1", exact: true })).toBeVisible();
  });

  test("restores a read article to the inbox", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "https://engineering.example-company-with-a-very-long-domain-name.com/posts/1",
      exact: true,
    });

    await page.goto("/archive");

    await row.getByRole("button", { name: "Restore to inbox" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Archive 3", exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Archive 3", exact: true })).toBeVisible();

    await page.goto("/");

    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 2", exact: true })).toBeVisible();
  });

  test("restores an article to the inbox with the keyboard", async ({ page }) => {
    const rows = page.getByRole("main").getByRole("listitem");

    await page.goto("/archive");

    await page.keyboard.press("j");
    await page.keyboard.press("u");

    await expect(page.getByRole("heading", { level: 1, name: "Archive 2", exact: true })).toBeVisible();
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toHaveAttribute("aria-current", "true");

    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: "Inbox 3", exact: true })).toBeVisible();
  });
});
