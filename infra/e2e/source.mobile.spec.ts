// cSpell:ignore Willison
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Source - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("keeps the source within the viewport width", async ({ page }) => {
    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("keeps the source article details within the viewport", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });

    await page.goto(`/sources/${fixtures.reader.sources.mixed.id}`);

    await expect(row.getByText("Read", { exact: true })).toBeInViewport({ ratio: 1 });
    await expect(row.getByText("– min", { exact: true })).toBeInViewport({ ratio: 1 });
    await expect(row.getByRole("time")).toBeInViewport({ ratio: 1 });
  });

  test("refreshes the source on pull down", async ({ page, swipe }) => {
    await page.goto(`/sources/${fixtures.reader.sources.healthy.id}`);
    await page.route(`**/api/sources/${fixtures.reader.sources.healthy.id}`, async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      await route.fulfill({ response, json: { ...json, data: { ...json.data, title: "Simon Willison" } } });
    });

    await swipe(page.getByRole("heading", { level: 1 }), { y: 200 });

    await expect(page.getByRole("heading", { level: 1, name: "Simon Willison", exact: true })).toBeVisible();
  });
});
