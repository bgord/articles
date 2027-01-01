import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Shortcuts - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("shows the shortcuts help", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+?");

    const help = page.getByRole("dialog", { name: "Keyboard shortcuts" });

    await expect(help).toBeVisible();
    await expect(help.getByText("Global", { exact: true })).toBeVisible();
    await expect(help.getByRole("heading", { name: "Inbox", exact: true })).toBeVisible();
    await expect(help.getByText("Shift+A", { exact: true })).toBeVisible();
    await expect(help.getByText("Cmd+V", { exact: true })).toBeVisible();
    await expect(help.getByText("n", { exact: true })).toBeVisible();
    await expect(help.getByText("g i", { exact: true })).toBeVisible();
    await expect(help.getByText("g a", { exact: true })).toBeVisible();
    await expect(help.getByText("g s", { exact: true })).toBeVisible();
    await expect(help.getByText("g p", { exact: true })).toBeVisible();
    await expect(help.getByText("j", { exact: true })).toBeVisible();
    await expect(help.getByText("k", { exact: true })).toBeVisible();
    await expect(help.getByText("g g", { exact: true })).toBeVisible();
    await expect(help.getByText("G", { exact: true })).toBeVisible();
    await expect(help.getByText("Esc", { exact: true })).toBeVisible();
    await expect(help.getByText("o", { exact: true })).toBeVisible();
    await expect(help.getByText("O", { exact: true })).toBeVisible();
    await expect(help.getByText("Open article and mark as read", { exact: true })).toBeVisible();
    await expect(help.getByText("C", { exact: true })).toBeVisible();
    await expect(help.getByText("Open comments and mark as read", { exact: true })).toBeVisible();
    await expect(help.getByText("h", { exact: true })).toBeVisible();
    await expect(help.getByText("c", { exact: true })).toBeVisible();
    await expect(help.getByText("y", { exact: true })).toBeVisible();
    await expect(help.getByText("n", { exact: true })).toBeVisible();
    await expect(help.getByText("u", { exact: true })).toBeVisible();
    await expect(help.getByText("f", { exact: true })).toBeVisible();
    await expect(help.getByText("F", { exact: true })).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(help).toBeHidden();
  });

  test("shows the shortcuts help from the top on a short screen", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto("/");

    await page.keyboard.press("Shift+?");

    await expect(
      page
        .getByRole("dialog", { name: "Keyboard shortcuts" })
        .getByText("Keyboard shortcuts", { exact: true }),
    ).toBeInViewport();
  });

  test("ignores the global shortcuts while the shortcuts help is open", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+?");
    await page.keyboard.press("g");
    await page.keyboard.press("a");

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();
    await expect(page).toHaveURL("/");
  });

  test("keeps the close button in view while scrolling the shortcuts help", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 300 });
    await page.goto("/");

    await page.keyboard.press("Shift+?");

    const help = page.getByRole("dialog", { name: "Keyboard shortcuts" });

    await help.evaluate((element) => element.scrollTo({ top: element.scrollHeight, behavior: "instant" }));
    await expect.poll(() => help.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await expect(help.getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 1 });

    await help.getByRole("button", { name: "Close" }).click();

    await expect(help).toBeHidden();
  });

  test("opens the shortcuts help with the button", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Show keyboard shortcuts" }).click();

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();

    await page
      .getByRole("dialog", { name: "Keyboard shortcuts" })
      .getByRole("button", { name: "Close" })
      .click();

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden();
  });

  test("goes to inbox", async ({ page }) => {
    await page.goto("/archive");

    await page.keyboard.press("g");
    await page.keyboard.press("i");

    await expect(page).toHaveURL("/");
  });

  test("goes to archive", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("g");
    await page.keyboard.press("a");

    await expect(page).toHaveURL("/archive");
  });

  test("goes to sources", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("g");
    await page.keyboard.press("s");

    await expect(page).toHaveURL("/sources");
  });

  test("goes to profile", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("g");
    await page.keyboard.press("p");

    await expect(page).toHaveURL("/profile");
  });

  test("focuses the add article input", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+A");

    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeFocused();
  });

  test("focuses the archive search", async ({ page }) => {
    await page.goto("/archive");

    await page.keyboard.press("/");

    await expect(page.getByRole("searchbox", { name: "Search archive" })).toBeFocused();
  });

  test("focuses the add source input", async ({ page }) => {
    await page.goto("/sources");

    await page.keyboard.press("Shift+A");

    await expect(page.getByRole("textbox", { name: "Feed URL" })).toBeFocused();
  });

  test("focuses the sources search", async ({ page }) => {
    await page.goto("/sources");

    await page.keyboard.press("/");

    await expect(page.getByRole("searchbox", { name: "Search sources" })).toBeFocused();
  });

  test("focuses the title blacklist add input", async ({ page }) => {
    await page.goto("/profile");

    await page.keyboard.press("Shift+A");

    await expect(page.getByRole("textbox", { name: "Title blacklist" })).toBeFocused();
  });

  test("focuses the host blacklist add input", async ({ page }) => {
    await page.goto("/profile");

    await page.keyboard.press("Shift+H");

    await expect(page.getByRole("textbox", { name: "Host blacklist" })).toBeFocused();
  });

  test("moves between the archived articles", async ({ page }) => {
    const first = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });
    const second = page.getByRole("listitem", { name: "https://www.theverge.com/posts/1", exact: true });

    await page.goto("/archive");

    await page.keyboard.press("j");
    await page.keyboard.press("j");

    await expect(second).toHaveAttribute("aria-current", "true");
    await expect(second).toBeFocused();
    await expect(first).not.toHaveAttribute("aria-current");

    await page.keyboard.press("k");

    await expect(first).toHaveAttribute("aria-current", "true");
    await expect(first).toBeFocused();
    await expect(second).not.toHaveAttribute("aria-current");
  });

  test("keeps moving between the archived articles while the key is held", async ({ page }) => {
    const rows = page.getByRole("main").getByRole("listitem");

    await page.goto("/archive");

    await page.keyboard.down("j");
    await page.keyboard.down("j");
    await page.keyboard.down("j");
    await page.keyboard.up("j");

    await expect(rows.nth(2)).toHaveAttribute("aria-current", "true");

    await page.keyboard.down("k");
    await page.keyboard.down("k");
    await page.keyboard.down("k");
    await page.keyboard.up("k");

    await expect(rows.first()).toHaveAttribute("aria-current", "true");
  });

  test("moves the focus from a row control to the archived article", async ({ page }) => {
    const first = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });
    const second = page.getByRole("listitem", { name: "https://www.theverge.com/posts/1", exact: true });

    await page.goto("/archive");
    await second.getByRole("button", { name: "Favorite" }).focus();

    await page.keyboard.press("j");

    await expect(first).toBeFocused();
  });

  test("jumps to the first and last archived articles", async ({ page }) => {
    const rows = page.getByRole("main").getByRole("listitem");

    await page.goto("/archive");

    await page.keyboard.press("Shift+G");

    await expect(rows.last()).toHaveAttribute("aria-current", "true");

    await page.keyboard.press("g");
    await page.keyboard.press("g");

    await expect(rows.first()).toHaveAttribute("aria-current", "true");
    await expect(rows.last()).not.toHaveAttribute("aria-current");
  });

  test("loads more archived articles when moving to the end", async ({ page }) => {
    const rows = page.getByRole("main").getByRole("listitem");

    await page.goto("/archive");

    await page.keyboard.press("Shift+G");
    await page.keyboard.press("j");

    await expect(rows).toHaveCount(40);

    await page.keyboard.press("j");

    await expect(rows.nth(20)).toHaveAttribute("aria-current", "true");
  });

  test("deselects the archived article", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/1", exact: true });

    await page.goto("/archive");

    await page.keyboard.press("j");

    await expect(row).toHaveAttribute("aria-current", "true");

    await page.keyboard.press("Escape");

    await expect(row).not.toHaveAttribute("aria-current");
  });

  test("opens the source of an archived article", async ({ page }) => {
    await page.goto("/archive");

    await page.keyboard.press("j");
    await page.keyboard.press("f");

    await expect(page).toHaveURL(`/sources/${fixtures.reader.sources.mixed.id}`);
  });

  test("opens the newspaper selection without a delivery email", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+N");

    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
  });
});

test.describe("Shortcuts - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("ignores the newspaper shortcut in an empty inbox", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+N");

    await expect(page.getByText("0 of 5", { exact: true })).toBeHidden();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeVisible();
  });
});

test.describe("Shortcuts - procrastinator", () => {
  test.use({ storageState: ".auth/procrastinator.json" });

  test("starts the newspaper", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+N");

    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Newspaper", exact: true })).toBeHidden();
  });

  test("closes the newspaper", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+N");
    await page.keyboard.press("Escape");

    await expect(page.getByText("0 of 5", { exact: true })).toBeHidden();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Newspaper", exact: true })).toBeVisible();
  });

  test("keeps the newspaper open when closing the shortcuts help", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Shift+N");
    await page.keyboard.press("Shift+?");
    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden();
    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
  });

  test("moves between the inbox articles", async ({ page }) => {
    const first = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const second = page.getByRole("listitem", {
      name: "How DNS TTLs actually work (and why your change took 3 hours)",
      exact: true,
    });

    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("j");

    await expect(second).toHaveAttribute("aria-current", "true");
    await expect(first).not.toHaveAttribute("aria-current");

    await page.keyboard.press("k");

    await expect(first).toHaveAttribute("aria-current", "true");
    await expect(second).not.toHaveAttribute("aria-current");
  });

  test("shows the article actions on the active row only", async ({ page }) => {
    const first = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const second = page.getByRole("listitem", {
      name: "How DNS TTLs actually work (and why your change took 3 hours)",
      exact: true,
    });
    const actions = page.locator('[data-visible="row-active"]');

    await page.goto("/");

    await expect(first.locator(actions)).toHaveCSS("opacity", "0");
    await expect(second.locator(actions)).toHaveCSS("opacity", "0");

    await first.hover();

    await expect(first.locator(actions)).toHaveCSS("opacity", "1");
    await expect(second.locator(actions)).toHaveCSS("opacity", "0");

    await page.mouse.move(0, 0);

    await expect(first.locator(actions)).toHaveCSS("opacity", "0");

    await page.keyboard.press("j");

    await expect(first.locator(actions)).toHaveCSS("opacity", "1");
    await expect(second.locator(actions)).toHaveCSS("opacity", "0");

    await page.keyboard.press("Escape");
    await first.getByRole("button", { name: "Mark as read", exact: true }).focus();
    await page.keyboard.press("Tab");

    await expect(first.getByRole("button", { name: "Dismiss", exact: true })).toBeFocused();
    await expect(first.locator(actions)).toHaveCSS("opacity", "1");
    await expect(second.locator(actions)).toHaveCSS("opacity", "0");
  });

  test("jumps to the first and last inbox articles", async ({ page }) => {
    const first = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const last = page.getByRole("listitem", { name: "Notes on a very long URL", exact: true });

    await page.goto("/");

    await page.keyboard.press("Shift+G");

    await expect(last).toHaveAttribute("aria-current", "true");

    await page.keyboard.press("g");
    await page.keyboard.press("g");

    await expect(first).toHaveAttribute("aria-current", "true");
    await expect(last).not.toHaveAttribute("aria-current");
  });

  test("deselects the inbox article", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await page.keyboard.press("j");

    await expect(row).toHaveAttribute("aria-current", "true");

    await page.keyboard.press("Escape");

    await expect(row).not.toHaveAttribute("aria-current");
  });

  test("ignores the article shortcuts while the shortcuts help is open", async ({ page }) => {
    const decisions: Array<string> = [];

    await page.route("**/api/articles/*/dismiss", (route) => {
      decisions.push(route.request().url());
      return route.fulfill({ status: 412 });
    });
    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("Shift+?");
    await page.keyboard.press("n");
    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden();
    expect(decisions).toEqual([]);
  });

  test("keeps the inbox article selected when closing the shortcuts help", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("Shift+?");
    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden();
    await expect(row).toHaveAttribute("aria-current", "true");
  });

  test("opens an article", async ({ context, page }) => {
    await context.route("https://simonwillison.net/**", (route) => route.fulfill({ body: "" }));
    await page.route("**/api/articles/*/open", (route) => route.fulfill({ status: 200 }));
    await page.goto("/");

    await page.keyboard.press("j");
    const popup = page.waitForEvent("popup");
    await page.keyboard.press("o");

    await expect(await popup).toHaveURL("https://simonwillison.net/2026/Oct/22/sqlite-vectors/");
  });

  test("opens the homepage of an article", async ({ context, page }) => {
    await context.route("https://simonwillison.net/**", (route) => route.fulfill({ body: "" }));
    await page.route("**/api/articles/*/open", (route) => route.fulfill({ status: 200 }));
    await page.goto("/");

    await page.keyboard.press("j");
    const popup = page.waitForEvent("popup");
    await page.keyboard.press("h");

    await expect(await popup).toHaveURL("https://simonwillison.net/");
  });

  test("opens the comments of an article", async ({ context, page }) => {
    await context.route("https://lobste.rs/**", (route) => route.fulfill({ body: "" }));
    await page.route("**/api/articles/*/open", (route) => route.fulfill({ status: 200 }));
    await page.goto("/");

    await page.keyboard.press("j");
    const popup = page.waitForEvent("popup");
    await page.keyboard.press("c");

    await expect(await popup).toHaveURL("https://lobste.rs/s/x1y2z3/vector_search_in_sqlite");
  });

  test("opens the source of an article", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("f");

    await expect(page).toHaveURL(`/sources/${fixtures.procrastinator.source.id}`);
  });

  test("goes to sources with an article selected", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("g");
    await page.keyboard.press("s");

    await expect(page).toHaveURL("/sources");
  });

  test("ignores the article shortcuts in the newspaper selection", async ({ page }) => {
    const current = page.getByRole("main").getByRole("listitem").and(page.locator("[aria-current]"));

    await page.goto("/");

    await page.keyboard.press("Shift+N");
    await page.keyboard.press("j");

    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
    await expect(current).toHaveCount(0);
  });
});

test.describe("Shortcuts - hoarder", () => {
  test.use({ storageState: ".auth/hoarder.json" });

  test("loads more inbox articles when moving to the end", async ({ page }) => {
    const rows = page.getByRole("main").getByRole("listitem");

    await page.goto("/");

    await page.keyboard.press("Shift+G");
    await page.keyboard.press("j");

    await expect(rows).toHaveCount(25);

    await page.keyboard.press("j");

    await expect(rows.nth(20)).toHaveAttribute("aria-current", "true");
  });
});
