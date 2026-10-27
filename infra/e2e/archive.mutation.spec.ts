import { expect, test } from "./test";

test.describe("Archive - reader-archive-mutation", () => {
  test.use({ storageState: ".auth/reader-archive-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("restores a dismissed article to the inbox", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "/posts/2" });

    await page.goto("/archive");

    await row.getByRole("button", { name: "Restore to inbox" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("4", { exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("4", { exact: true })).toBeVisible();

    await page.goto("/");

    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 1", exact: true })).toBeVisible();
  });

  test("restores a read article to the inbox", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "/posts/1" });

    await page.goto("/archive");

    await row.getByRole("button", { name: "Restore to inbox" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("3", { exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 }).getByText("3", { exact: true })).toBeVisible();

    await page.goto("/");

    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 2", exact: true })).toBeVisible();
  });
});
