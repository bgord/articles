import { expect, test } from "./test";

test.describe("Inbox - procrastinator-mutation", () => {
  test.use({ storageState: ".auth/procrastinator-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("opens the comments, marks the article as read and undoes it with the keyboard", async ({
    context,
    page,
  }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await context.route("https://lobste.rs/**", (route) => route.fulfill({ body: "" }));
    await page.goto("/");

    await page.keyboard.press("j");
    const popup = page.waitForEvent("popup");
    const open = page.waitForResponse("**/api/articles/*/open");
    await page.keyboard.press("Shift+C");

    await expect(await popup).toHaveURL("https://lobste.rs/s/x1y2z3/vector_search_in_sqlite");
    expect((await open).status()).toEqual(200);
    expect((await open).request().postDataJSON()).toEqual({ target: "comments" });
    await expect(row).toBeHidden();
    await expect(undo.getByText("Marked as read", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 9", exact: true })).toBeVisible();

    await page.keyboard.press("u");

    await expect(undo).toBeHidden();
    await expect(row).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 10", exact: true })).toBeVisible();
  });

  test("marks an article as read", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 9", exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 9", exact: true })).toBeVisible();
  });

  test("dismisses an article", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "How DNS TTLs actually work (and why your change took 3 hours)",
      exact: true,
    });

    await page.goto("/");

    await row.getByRole("button", { name: "Dismiss" }).click();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 8", exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 8", exact: true })).toBeVisible();
  });

  test("adds an article", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://example.com/inbox-article", exact: true });

    await page.goto("/");

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/inbox-article");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(row.getByText("Manual", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem").first()).toHaveAccessibleName(
      "https://example.com/inbox-article",
    );
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 9", exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("");

    await page.reload();

    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 9", exact: true })).toBeVisible();
  });

  test("rejects adding an article already in the inbox", async ({ page }) => {
    await page.goto("/");

    await page
      .getByRole("textbox", { name: "Article URL" })
      .fill("https://www.economist.com/finance-and-economics/2026/10/20/the-euro-zones-quiet-recovery");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Already in the inbox", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Clear" }).click();

    await expect(page.getByText("Already in the inbox", { exact: true })).toBeHidden();

    await page.reload();

    await expect(page.getByRole("heading", { level: 1, name: "Inbox 9", exact: true })).toBeVisible();
  });

  test("rejects adding an equivalent of an article already in the inbox", async ({ page }) => {
    await page.goto("/");

    await page
      .getByRole("textbox", { name: "Article URL" })
      .fill("http://economist.com/finance-and-economics/2026/10/20/the-euro-zones-quiet-recovery/");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Already in the inbox", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { level: 1, name: "Inbox 9", exact: true })).toBeVisible();
  });

  test("adds the site of an article to sources", async ({ page }) => {
    await page.clock.install();

    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");

    await row.getByRole("button", { name: "Add theverge.com to sources" }).click();

    await expect(row.getByText("Added to sources: theverge.com", { exact: true })).toBeVisible();
    await expect(row.getByRole("button", { name: "Add theverge.com to sources" })).toBeHidden();

    await page.clock.fastForward(5000);

    await expect(row.getByText("Added to sources: theverge.com", { exact: true })).toBeHidden();
    await expect(row.getByRole("button", { name: "Add theverge.com to sources" })).toBeHidden();

    await page.goto("/sources");

    await expect(page.getByRole("button", { name: "Remove theverge.com" })).toBeVisible();
  });

  test("hides adding a site already in sources", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");

    await expect(row).toBeVisible();
    await expect(row.getByRole("button", { name: "Add theverge.com to sources" })).toBeHidden();
  });

  test("shows adding a site again after removing it from sources", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/sources");

    await page.getByRole("button", { name: "Remove theverge.com" }).click();
    await page
      .getByRole("dialog", { name: "Remove source" })
      .getByRole("button", { name: "Remove", exact: true })
      .click();

    await expect(page.getByRole("button", { name: "Remove theverge.com" })).toBeHidden();

    await page.goto("/");

    await expect(row.getByRole("button", { name: "Add theverge.com to sources" })).toBeVisible();
  });

  test("sends a newspaper", async ({ page }) => {
    const first = page.getByRole("listitem", {
      name: "Event sourcing in practice, a decade later: what we learned from running it in production across eleven teams",
      exact: true,
    });
    const second = page.getByRole("listitem", { name: "The two Reacts", exact: true });

    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await first.click();
    await second.click();
    await page.getByRole("button", { name: "Send", exact: true }).click();

    await expect(page.getByText("Newspaper scheduled", { exact: true })).toBeVisible();
    await expect(first).toBeHidden();
    await expect(second).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 7", exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeVisible();

    await page.getByRole("button", { name: "Close" }).click();

    await expect(page.getByText("Newspaper scheduled", { exact: true })).toBeHidden();
  });

  test("adds the site of an article to sources with the keyboard", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("j");
    await page.keyboard.press("Shift+F");

    await expect(row.getByText("Added to sources: theverge.com", { exact: true })).toBeVisible();
    await expect(row.getByRole("button", { name: "Add theverge.com to sources" })).toBeHidden();

    await row.getByRole("link", { name: "theverge.com", exact: true }).click();

    await expect(page).toHaveTitle("theverge.com - Articles");
  });

  test("marks an article as read with the keyboard", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://example.com/inbox-article", exact: true });

    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("y");

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 6", exact: true })).toBeVisible();
    await expect(
      page.getByRole("listitem", {
        name: "Apple cuts the Vision Pro price again as sales stall",
        exact: true,
      }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("dismisses an article with the keyboard", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("n");

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 5", exact: true })).toBeVisible();
    await expect(
      page.getByRole("listitem", {
        name: "https://danluu.com/slow-websites-2026/",
        exact: true,
      }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("undoes marking an article as read", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "Why I stopped using ORMs", exact: true });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(row).toBeHidden();
    await expect(undo.getByText("Marked as read", { exact: true })).toBeVisible();
    await expect(undo.getByText("Why I stopped using ORMs", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 4", exact: true })).toBeVisible();

    await undo.getByRole("button", { name: "Undo" }).click();

    await expect(undo).toBeHidden();
    await expect(page.getByRole("main").getByRole("listitem").nth(1)).toHaveAccessibleName(
      "Why I stopped using ORMs",
    );
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 5", exact: true })).toBeVisible();

    await page.reload();

    await expect(row).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 5", exact: true })).toBeVisible();
  });

  test("undoes dismissing an article with the keyboard", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "Why I stopped using ORMs", exact: true });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("j");
    await page.keyboard.press("n");

    await expect(row).toBeHidden();
    await expect(undo.getByText("Dismissed", { exact: true })).toBeVisible();
    await expect(undo.getByText("Why I stopped using ORMs", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("listitem", { name: "The euro zone's quiet recovery", exact: true }),
    ).toHaveAttribute("aria-current", "true");

    await page.keyboard.press("u");

    await expect(undo).toBeHidden();
    await expect(row).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 5", exact: true })).toBeVisible();
  });

  test("adds an article with a mirrored link", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://x.com/jack/status/20", exact: true });

    await page.goto("/");

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://x.com/jack/status/20");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(row.getByRole("link", { name: "x.com/jack/status/20", exact: true })).toHaveAttribute(
      "href",
      "https://xxcancel.com/jack/status/20",
    );
    await expect(row.getByRole("link", { name: "Open homepage" })).toHaveAttribute("href", "https://x.com");
  });

  test("opens an article and marks it as read with the keyboard", async ({ context, page }) => {
    const row = page.getByRole("listitem", { name: "https://x.com/jack/status/20", exact: true });

    await context.route("https://xxcancel.com/**", (route) => route.fulfill({ body: "" }));
    await page.goto("/");

    await page.keyboard.press("j");
    const popup = page.waitForEvent("popup");
    const open = page.waitForResponse("**/api/articles/*/open");
    await page.keyboard.press("Shift+O");

    await expect(await popup).toHaveURL("https://xxcancel.com/jack/status/20");
    expect((await open).status()).toEqual(200);
    expect((await open).request().postDataJSON()).toEqual({ target: "article" });
    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 5", exact: true })).toBeVisible();
    await expect(
      page.getByRole("listitem", { name: "https://danluu.com/slow-websites-2026/", exact: true }),
    ).toHaveAttribute("aria-current", "true");

    await page.reload();

    await expect(row).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Inbox 5", exact: true })).toBeVisible();
  });
});
