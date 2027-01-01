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

  test("keeps the article actions within the viewport", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://www.theverge.com/posts/1", exact: true });

    await page.goto("/archive");

    await expect(row.getByRole("button", { name: "Favorite" })).toBeInViewport({ ratio: 1 });
    await expect(row.getByRole("button", { name: "Restore to inbox" })).toBeInViewport({ ratio: 1 });
    await expect(row.getByRole("button", { name: "Favorite" })).toHaveCSS("opacity", "1");
    await expect(row.getByRole("button", { name: "Restore to inbox" })).toHaveCSS("opacity", "1");
  });

  test("lays out every archived article at the same height", async ({ page }) => {
    const rows = page.getByRole("main").getByRole("listitem");

    await page.goto("/archive");

    await expect(rows).toHaveCount(20);
    expect(
      await rows.evaluateAll(
        (items) => new Set(items.map((item) => item.getBoundingClientRect().height)).size,
      ),
    ).toBe(1);
  });

  test("keeps the statistics within the viewport", async ({ page }) => {
    await page.goto("/archive");

    await page.getByRole("button", { name: "Statistics" }).click();

    await expect(
      page.getByRole("dialog", { name: "Statistics" }).getByRole("button", { name: "Close" }),
    ).toBeInViewport({ ratio: 1 });
  });

  test("scrolls to the top keeping the filters when tapping the current page", async ({ page }) => {
    await page.goto("/archive?status=delivered");
    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.getByRole("navigation").getByRole("link", { name: "Archive" }).click();

    await expect(page).toHaveURL("/archive?status=delivered");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});
