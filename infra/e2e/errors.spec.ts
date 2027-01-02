import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Errors - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("shows the error when the sources fail to load and recovers", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/sources", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("navigation").getByRole("link", { name: "Sources" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Could not load this page" })).toBeVisible();
    await expect(page.getByText("No sources yet", { exact: true })).toBeHidden();

    await page.unroute("**/api/sources");
    await page.getByRole("button", { name: "Try again" }).click();

    await expect(page.getByRole("heading", { level: 1, name: /^Sources/ })).toBeVisible();
  });

  test("shows the error when the source fails to load", async ({ page }) => {
    await page.goto("/sources");
    await page.route(`**/api/sources/${fixtures.reader.sources.mixed.id}`, (route) =>
      route.fulfill({ status: 500 }),
    );

    await page.getByRole("link", { name: fixtures.reader.sources.mixed.url, exact: true }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Could not load this page" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Source not found" })).toBeHidden();
  });

  test("shows the error when a preference fails to load", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/preferences/weekly-summary/get", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("navigation").getByRole("link", { name: "Profile" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Could not load this page" })).toBeVisible();
  });

  test("goes to the login when the session is gone", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/sources", (route) => route.fulfill({ status: 401 }));

    await page.getByRole("navigation").getByRole("link", { name: "Sources" }).click();

    await expect(page).toHaveURL("/public/login.html");
  });

  test("hides the statistics when they fail to load", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/statistics", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("navigation").getByRole("link", { name: "Archive" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Archive 131", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Statistics" })).toBeHidden();
  });
});

test.describe("Errors - signed out", () => {
  test("goes to the login from a page with data", async ({ page }) => {
    await page.goto("/sources");

    await expect(page).toHaveURL("/public/login.html");
  });
});
