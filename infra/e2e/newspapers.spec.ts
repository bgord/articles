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

test.describe("Newspapers - subscriber", () => {
  test.use({ storageState: ".auth/subscriber.json" });

  test("shows a page of newspapers", async ({ page }) => {
    await page.goto("/newspapers");

    await expect(page.getByRole("main").getByRole("group")).toHaveCount(10);
    await expect(page.getByText("No newspapers yet", { exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Load more" })).toBeVisible();
  });

  test("shows the articles of a sent newspaper", async ({ page }) => {
    await page.goto("/newspapers");

    await page.getByText("1 skipped", { exact: true }).click();

    await expect(page.getByRole("link", { name: "A chain reaction", exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "The euro zone's quiet recovery", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Skipped", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "https://danluu.com/cocktail-ideas/", exact: true }),
    ).toBeVisible();
  });

  test("shows why a newspaper failed", async ({ page }) => {
    await page.goto("/newspapers");

    await expect(page.getByRole("note")).toHaveCount(4);
    await expect(page.getByText("No delivery email", { exact: true })).toBeVisible();
    await expect(page.getByText("Nothing to read", { exact: true })).toBeVisible();
    await expect(page.getByText("Sending timed out", { exact: true })).toBeVisible();
    await expect(page.getByText("Could not be sent", { exact: true })).toBeVisible();
  });

  test("opens the profile from a newspaper without a delivery email", async ({ page }) => {
    await page.goto("/newspapers");

    await page.getByRole("link", { name: "Add email", exact: true }).click();

    await expect(page).toHaveURL("/profile");
  });

  test("opens the inbox from a failed newspaper", async ({ page }) => {
    await page.goto("/newspapers");

    await page
      .getByRole("note")
      .filter({ hasText: "Sending timed out" })
      .getByRole("link", { name: "Open inbox", exact: true })
      .click();

    await expect(page).toHaveURL("/");
  });

  test("loads more newspapers", async ({ page }) => {
    await page.goto("/newspapers");

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByRole("main").getByRole("group")).toHaveCount(12);
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("shows an error when more newspapers cannot be loaded", async ({ page }) => {
    await page.goto("/newspapers");
    await page.route("**/api/newspapers", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByText("Could not load more articles", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("group")).toHaveCount(10);
  });
});
