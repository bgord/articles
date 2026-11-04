// cSpell:ignore lobste
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Errors - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("shows the empty state when the sources fail to load", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/sources", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("navigation").getByRole("link", { name: "Sources" }).click();

    await expect(page.getByText("No sources yet", { exact: true })).toBeVisible();
  });

  test("shows the source not found when the source fails to load", async ({ page }) => {
    await page.goto("/sources");
    await page.route(`**/api/sources/${fixtures.reader.sources.mixed.id}`, (route) =>
      route.fulfill({ status: 500 }),
    );

    await page.getByRole("link", { name: fixtures.reader.sources.mixed.url, exact: true }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Source not found" })).toBeVisible();

    await page.getByRole("link", { name: "Go to sources" }).click();

    await expect(page).toHaveURL("/sources");
  });

  test("hides the statistics when they fail to load", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/statistics", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("navigation").getByRole("link", { name: "Archive" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Archive 131", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Statistics" })).toBeHidden();
  });
});
