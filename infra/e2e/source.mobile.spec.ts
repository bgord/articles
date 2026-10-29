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
});
