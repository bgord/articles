import { expect, test } from "./test";

test.describe("Newspapers - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("shows the newspapers empty state", async ({ page }) => {
    await page.goto("/newspapers");

    await expect(page).toHaveTitle("Newspapers - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "Newspapers", exact: true })).toBeVisible();
    await expect(page.getByText("No newspapers yet", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Newspapers you send from the inbox show up here", { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("opens the newspapers from the navigation", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("navigation").getByRole("link", { name: "Newspapers" }).click();

    await expect(page).toHaveURL("/newspapers");
    await expect(page.getByRole("heading", { level: 1, name: "Newspapers", exact: true })).toBeVisible();
  });
});
