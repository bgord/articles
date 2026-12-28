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

  test("shows the swipe hint", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText("Swipe right to read, left to dismiss", { exact: true })).toBeVisible();
  });

  test("hides the swipe hint once dismissed", async ({ page }) => {
    const hint = page.getByText("Swipe right to read, left to dismiss", { exact: true });

    await page.goto("/");

    await page.getByRole("button", { name: "OK", exact: true }).tap();

    await expect(hint).toBeHidden();

    await page.reload();

    await expect(hint).toBeHidden();
  });

  test("marks an article as read on swipe right", async ({ page, swipe }) => {
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await swipe(row, { x: 150 });

    await expect(undo.getByText("Marked as read", { exact: true })).toBeVisible();
  });

  test("dismisses an article on swipe left", async ({ page, swipe }) => {
    await page.route("**/api/articles/*/dismiss", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await swipe(row, { x: -150 });

    await expect(undo.getByText("Dismissed", { exact: true })).toBeVisible();
  });

  test("keeps the article when the swipe turns into a scroll", async ({ page, swipe }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await swipe(row, { x: 20, y: -200 });

    await expect(row).toBeVisible();
    await expect(page.getByRole("region", { name: "Undo" })).toBeHidden();
  });

  test("keeps the article on a short swipe", async ({ page, swipe }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await swipe(row, { x: 50 });

    await expect(row).toBeVisible();
    await expect(page.getByRole("region", { name: "Undo" })).toBeHidden();
  });

  test("refreshes the inbox on pull down", async ({ page, swipe }) => {
    await page.goto("/");
    await page.route("**/api/articles/unread", async (route) => {
      const response = await route.fetch();

      const json = await response.json();
      const entries = json.data.entries.slice(0, -1);

      await route.fulfill({ response, json: { ...json, data: { ...json.data, entries } } });
    });

    await swipe(page.getByRole("heading", { level: 1, name: "Inbox", exact: true }), { y: 200 });

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9);
  });

  test("shows the page error when the refresh fails offline", async ({ page, swipe }) => {
    await page.goto("/");
    await page.route("**/api/articles/unread", (route) => route.abort("internetdisconnected"));

    await swipe(page.getByRole("heading", { level: 1, name: "Inbox", exact: true }), { y: 200 });

    await expect(
      page.getByRole("heading", { level: 1, name: "Could not load this page", exact: true }),
    ).toBeVisible();

    await page.unroute("**/api/articles/unread");
    await page.getByRole("button", { name: "Try again", exact: true }).tap();

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(10);
  });

  test("keeps the page error when the retry fails offline", async ({ page, swipe }) => {
    await page.goto("/");
    await page.route("**/api/**", (route) => route.abort("internetdisconnected"));
    await swipe(page.getByRole("heading", { level: 1, name: "Inbox", exact: true }), { y: 200 });
    const retry = page.waitForEvent("requestfailed");

    await page.getByRole("button", { name: "Try again", exact: true }).tap();
    await retry;

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Could not load this page");
  });

  test("keeps the inbox on a short pull", async ({ page, swipe }) => {
    await page.goto("/");
    await page.route("**/api/articles/unread", async (route) => {
      const response = await route.fetch();

      const json = await response.json();
      const entries = json.data.entries.slice(0, -1);

      await route.fulfill({ response, json: { ...json, data: { ...json.data, entries } } });
    });

    await swipe(page.getByRole("heading", { level: 1, name: "Inbox", exact: true }), { y: 60 });

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(10);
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

  test("keeps the undo within the viewport", async ({ page, swipe }) => {
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await swipe(row, { x: 150 });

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
