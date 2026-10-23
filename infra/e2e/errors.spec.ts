// cSpell:ignore lobste
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Errors - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("shows the source not found when the source fails to load", async ({ page }) => {
    await page.goto("/sources");
    await page.route(`**/api/sources/${fixtures.reader.sources.mixed.id}`, (route) =>
      route.fulfill({ status: 500 }),
    );

    await page.getByRole("link", { name: /lobste\.rs/ }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Source not found" })).toBeVisible();

    await page.getByRole("link", { name: "Go to sources" }).click();

    await expect(page).toHaveURL("/sources");
  });
});
