// cSpell:ignore theverge
import { expect, test } from "./test";

test.describe("Archive - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("keeps the archive within the viewport width", async ({ page }) => {
    await page.goto("/archive");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("keeps the restore button within the viewport", async ({ page }) => {
    const row = page
      .getByRole("main")
      .getByRole("listitem")
      .filter({ hasText: "https://www.theverge.com/posts/1" });

    await page.goto("/archive");

    await expect(row.getByRole("button", { name: "Restore to inbox" })).toBeInViewport({ ratio: 1 });
  });

  test("keeps the statistics within the viewport", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("button", { name: "Statistics" }).click();

    await expect(
      page.getByRole("dialog", { name: "Statistics" }).getByRole("button", { name: "Close" }),
    ).toBeInViewport({ ratio: 1 });
  });
});
