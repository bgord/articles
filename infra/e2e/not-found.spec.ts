// cSpell:ignore jvns
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Not found - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("shows the page not found for an unknown route", async ({ page }) => {
    await page.goto("/no-such-page");

    await expect(page).toHaveTitle("Not found - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "not found", exact: true })).toBeVisible();
  });

  test("shows the source not found for an unknown source", async ({ page }) => {
    await page.goto("/sources/00000000-0000-4000-8000-000000000000");

    await expect(page).toHaveTitle("Not found - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "Source not found" })).toBeVisible();
    await expect(
      page.getByText("It may have been removed, or the link is wrong", { exact: true }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Go to sources" }).click();

    await expect(page).toHaveURL("/sources");
  });

  test("shows the source not found for a malformed source id", async ({ page }) => {
    await page.goto("/sources/not-a-uuid");

    await expect(page.getByRole("heading", { level: 1, name: "Source not found" })).toBeVisible();

    await page.getByRole("link", { name: "Go to sources" }).click();

    await expect(page).toHaveURL("/sources");
  });

  test("goes back to the sources from the source not found", async ({ page }) => {
    await page.goto("/sources/00000000-0000-4000-8000-000000000000");

    await page.getByRole("link", { name: "Back" }).click();

    await expect(page).toHaveURL("/sources");
  });

  test("hides another user's source", async ({ page }) => {
    await page.goto(`/sources/${fixtures.readerMutation.sources.sparse.id}`);

    await expect(page.getByRole("heading", { level: 1, name: "Source not found" })).toBeVisible();
    await expect(page.getByText("jvns.ca")).toBeHidden();
  });
});
