// cSpell:ignore upcasting
import { expect, test } from "./test";

test.describe("Inbox - procrastinator", () => {
  test.use({ storageState: ".auth/procrastinator.json" });

  test("keeps the inbox within the viewport width", async ({ page }) => {
    await page.goto("/");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("keeps the article actions within the viewport", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await expect(row.getByRole("button", { name: "Mark as read" })).toBeInViewport({ ratio: 1 });
    await expect(row.getByRole("button", { name: "Dismiss" })).toBeInViewport({ ratio: 1 });
  });

  test("reveals the full description on the first tap", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Event sourcing in practice, a decade later: what we learned from running it in production across eleven teams",
      exact: true,
    });
    const description = row.getByRole("button", {
      name: "Upcasting, projections that drift, snapshots nobody needed, and the one decision we would make differently if we were starting again tomorrow morning with what we know now.",
      exact: true,
    });

    await page.goto("/");

    const clamped = await description.evaluate((element) => element.clientHeight);

    await description.tap();

    await expect(description).toHaveAttribute("aria-expanded", "true");
    expect(await description.evaluate((element) => element.clientHeight)).toBeGreaterThan(clamped);
  });

  test("keeps the undo within the viewport", async ({ page }) => {
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(undo.getByRole("button", { name: "Undo" })).toBeInViewport({ ratio: 1 });
    await expect(undo.getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 1 });
  });

  test("shows the disabled clear button before the article url is typed", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("button", { name: "Clear" })).toBeDisabled();

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");

    await expect(page.getByRole("button", { name: "Clear" })).toBeEnabled();
  });

  test("keeps the newspaper footer within the viewport", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await row.click();

    await expect(page.getByText("1 of 5", { exact: true })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Cancel" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Download", exact: true })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Send", exact: true })).toBeInViewport({ ratio: 1 });
  });
});
