import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Inbox - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("shows the inbox empty state", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Inbox - Articles");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Inbox");
    await expect(page.getByText("Inbox is empty", { exact: true })).toBeVisible();
    await expect(page.getByText("Paste a URL or add a source", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(0);
  });

  test("shows adding an article once the url is typed", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("button", { name: "Add", exact: true })).toBeHidden();

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");

    await expect(page.getByRole("button", { name: "Add", exact: true })).toBeEnabled();
  });

  test("clears the article url", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("button", { name: "Clear" })).toBeHidden();

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");
    await page.getByRole("button", { name: "Clear" }).click();

    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("");
    await expect(page.getByRole("button", { name: "Clear" })).toBeHidden();
  });

  test("clears the article url with the keyboard", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/add", (route) =>
      route.fulfill({ status: 400, json: { message: "article.not.found" } }),
    );

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");
    await page.keyboard.press("Enter");

    await expect(page.getByText("Article not found", { exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue(
      "https://example.com/article",
    );

    await page.keyboard.press("Escape");

    await expect(page.getByText("Article not found", { exact: true })).toBeHidden();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("");
    await expect(page.getByRole("textbox", { name: "Article URL" })).not.toBeFocused();
  });

  test("fills the article url on paste", async ({ page }) => {
    await page.goto("/");

    await page.evaluate(() => navigator.clipboard.writeText("https://example.com/first"));
    await page.keyboard.press("ControlOrMeta+V");

    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("https://example.com/first");
    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeFocused();

    await page.getByRole("heading", { level: 1 }).click();
    await page.evaluate(() => navigator.clipboard.writeText("https://example.com/second"));
    await page.keyboard.press("ControlOrMeta+V");

    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue(
      "https://example.com/second",
    );
  });

  test("ignores pasting a url while a dialog is open", async ({ page }) => {
    await page.goto("/");

    await page.evaluate(() => navigator.clipboard.writeText("https://example.com/article"));
    await page.keyboard.press("Shift+?");
    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();
    await page.keyboard.press("ControlOrMeta+V");
    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("");
  });

  test("rejects an invalid article url", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("textbox", { name: "Article URL" }).fill("not-a-url");

    await expect(
      page.getByRole("textbox", { name: "Article URL" }).and(page.locator(":invalid")),
    ).toHaveCount(1);

    await page.reload();

    await expect(page.getByText("Inbox is empty", { exact: true })).toBeVisible();
  });

  test("rejects adding an article that cannot be found", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/add", (route) =>
      route.fulfill({ status: 400, json: { message: "article.not.found" } }),
    );

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Article not found", { exact: true })).toBeVisible();
  });

  test("rejects adding a link that is not an article", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/add", (route) =>
      route.fulfill({ status: 400, json: { message: "article.not.html" } }),
    );

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article.pdf");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("This link does not lead to an article", { exact: true })).toBeVisible();
  });

  test("rejects adding an article with a blacklisted title", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/add", (route) =>
      route.fulfill({ status: 403, json: { message: "article.title.not.blacklisted" } }),
    );

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("The title contains a blacklisted word", { exact: true })).toBeVisible();
  });

  test("shows an error when the article cannot be added", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/add", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("textbox", { name: "Article URL" }).fill("https://example.com/article");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Could not add the article", { exact: true })).toBeVisible();
  });
});

test.describe("Inbox - procrastinator", () => {
  test.use({ storageState: ".auth/procrastinator.json" });

  test("shows the unread articles", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Inbox - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "Inbox", exact: true })).toBeVisible();
    await expect(page.getByText("Inbox is empty", { exact: true })).toBeHidden();
  });

  test("refreshes the inbox when the app becomes visible", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/unread", async (route) => {
      const response = await route.fetch();

      const json = await response.json();
      const entries = json.data.entries.slice(0, -1);

      await route.fulfill({ response, json: { ...json, data: { ...json.data, entries } } });
    });

    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9);
  });

  test("refreshes the inbox on refresh click", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/unread", async (route) => {
      const response = await route.fetch();

      const json = await response.json();
      const entries = json.data.entries.slice(0, -1);

      await route.fulfill({ response, json: { ...json, data: { ...json.data, entries } } });
    });

    await page.getByRole("button", { name: "Refresh inbox", exact: true }).click();

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9);
    await expect(page.getByRole("button", { name: "Inbox refreshed", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Refresh inbox", exact: true })).toBeVisible();
  });

  test("clears the app badge set by earlier versions", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(Notification, "permission", { get: () => "granted" });
      navigator.clearAppBadge = async () => {
        document.documentElement.dataset["badge"] = "cleared";
      };
    });

    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("data-badge", "cleared");
  });

  test("lists the unread articles by the newest first", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
      /Vector search in SQLite is now good enough for most side projects/,
      /How DNS TTLs actually work/,
      /Apple cuts the Vision Pro price again as sales stall/,
      /Event sourcing in practice, a decade later/,
      /danluu\.com\/slow-websites-2026\//,
      /Why I stopped using ORMs/,
      /The euro zone's quiet recovery/,
      /Making Architecture Matter/,
      /The two Reacts/,
      /Notes on a very long URL/,
    ]);
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("shows the interest of every article", async ({ page }) => {
    const likely = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const likelyThreshold = page.getByRole("listitem", {
      name: "How DNS TTLs actually work (and why your change took 3 hours)",
      exact: true,
    });
    const maybe = page.getByRole("listitem", {
      name: "Event sourcing in practice, a decade later: what we learned from running it in production across eleven teams",
      exact: true,
    });
    const maybeThreshold = page.getByRole("listitem", { name: "Why I stopped using ORMs", exact: true });
    const unlikely = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });
    const belowMaybe = page.getByRole("listitem", { name: "The euro zone's quiet recovery", exact: true });
    const unscored = page.getByRole("listitem", {
      name: "https://danluu.com/slow-websites-2026/",
      exact: true,
    });

    await page.goto("/");

    await expect(likely).toHaveAttribute("title", "Likely interesting (91%)");
    await expect(likelyThreshold).toHaveAttribute("title", "Likely interesting (50%)");
    await expect(maybe).toHaveAttribute("title", "Maybe interesting (36%)");
    await expect(maybeThreshold).toHaveAttribute("title", "Maybe interesting (25%)");
    await expect(unlikely).toHaveAttribute("title", "Likely not interesting (4%)");
    await expect(belowMaybe).toHaveAttribute("title", "Likely not interesting (24%)");
    await expect(unscored).toHaveAttribute("title", "Not scored");
  });

  test("shows the clickbait marker", async ({ page }) => {
    const clickbait = page.getByRole("listitem", {
      name: "How DNS TTLs actually work (and why your change took 3 hours)",
      exact: true,
    });
    const notClickbait = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const unassessed = page.getByRole("listitem", {
      name: "https://danluu.com/slow-websites-2026/",
      exact: true,
    });

    await page.goto("/");

    await expect(clickbait.getByRole("img", { name: "Clickbait" })).toBeVisible();
    await expect(notClickbait.getByRole("img", { name: "Clickbait" })).toBeHidden();
    await expect(unassessed.getByRole("img", { name: "Clickbait" })).toBeHidden();
  });

  test("shows the rare source marker", async ({ page }) => {
    const rare = page.getByRole("listitem", { name: "Notes on a very long URL", exact: true });
    const frequent = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const web = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");

    await expect(rare.getByRole("img", { name: "Rare source" })).toBeVisible();
    await expect(frequent.getByRole("img", { name: "Rare source" })).toBeHidden();
    await expect(web.getByRole("img", { name: "Rare source" })).toBeHidden();
  });

  test("shows a complete article", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const url = "https://simonwillison.net/2026/Oct/22/sqlite-vectors/";

    await page.goto("/");

    await expect(
      row.getByRole("link", { name: "Vector search in SQLite is now good enough for most side projects" }),
    ).toHaveAttribute("href", url);
    await expect(
      row.getByText(
        "Notes on sqlite-vec 0.3, what changed in the index format, and benchmarks against pgvector on a laptop with a million rows and a cold cache.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(row.getByRole("link", { name: url, exact: true })).toHaveAttribute("href", url);
    await expect(row.getByRole("link", { name: "Open homepage" })).toHaveAttribute(
      "href",
      "https://simonwillison.net",
    );
    await expect(row.getByText("6 min", { exact: true })).toBeVisible();
    await expect(row.getByRole("time")).toBeVisible();
    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toHaveAttribute(
      "href",
      `/sources/${fixtures.procrastinator.source.id}`,
    );
    await expect(row.getByRole("presentation")).toHaveCount(0);
    await expect(row.getByRole("link", { name: "Open comments" })).toHaveAttribute(
      "href",
      "https://lobste.rs/s/x1y2z3/vector_search_in_sqlite",
    );
    await expect(row.getByRole("button", { name: "Add simonwillison.net to sources" })).toBeVisible();
    await expect(row.getByRole("button", { name: "Mark as read" })).toBeVisible();
    await expect(row.getByRole("button", { name: "Dismiss" })).toBeVisible();
  });

  test("toggles the full title and description of an article", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const description = row.getByRole("button", {
      name: "Notes on sqlite-vec 0.3, what changed in the index format, and benchmarks against pgvector on a laptop with a million rows and a cold cache.",
      exact: true,
    });
    const clamp = description.locator('[data-transform="line-clamp"]');
    const title = row.getByRole("link", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await expect(description).toHaveAttribute("aria-expanded", "false");
    await expect(clamp).toHaveCount(1);
    await expect(title).toHaveAttribute("data-transform", "line-clamp");

    await description.click();

    await expect(description).toHaveAttribute("aria-expanded", "true");
    await expect(clamp).toHaveCount(0);
    await expect(title).not.toHaveAttribute("data-transform");

    await description.click();

    await expect(description).toHaveAttribute("aria-expanded", "false");
    await expect(clamp).toHaveCount(1);
    await expect(title).toHaveAttribute("data-transform", "line-clamp");
  });

  test("shows an article without metadata", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://danluu.com/slow-websites-2026/", exact: true });
    const url = "https://danluu.com/slow-websites-2026/";

    await page.goto("/");

    await expect(
      row.getByRole("link", { name: "danluu.com/slow-websites-2026/", exact: true }),
    ).toHaveAttribute("href", url);
    await expect(row.getByRole("link")).toHaveCount(3);
    await expect(row.getByRole("link", { name: "Open homepage" })).toHaveAttribute(
      "href",
      "https://danluu.com",
    );
    await expect(row.getByRole("button", { name: "Add danluu.com to sources" })).toBeVisible();
    await expect(row.getByText("– min", { exact: true })).toBeVisible();
    await expect(row.getByRole("time")).toBeVisible();
  });

  test("shows an article without a description", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "The two Reacts", exact: true });

    await page.goto("/");

    await expect(row.getByRole("link", { name: "The two Reacts", exact: true })).toBeVisible();
    await expect(row.getByRole("button", { expanded: false })).toHaveCount(0);
    await expect(row.getByText("14 min", { exact: true })).toBeVisible();
  });

  test("shows an article without a reading time", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "The euro zone's quiet recovery", exact: true });

    await page.goto("/");

    await expect(row.getByText("– min", { exact: true })).toBeVisible();
  });

  test("shows a video", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "Making Architecture Matter", exact: true });

    await page.goto("/");

    await expect(row.getByRole("img", { name: "Video", exact: true })).toBeVisible();
    await expect(row.getByText("1 min", { exact: true })).toBeHidden();
  });

  test("shows a manually added article", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");

    await expect(row.getByText("Manual", { exact: true })).toBeVisible();
    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toBeHidden();
    await expect(row.getByRole("button", { name: "Add theverge.com to sources" })).toBeVisible();
  });

  test("shows an error when the site of an article cannot be added to sources", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");
    await page.route("**/api/sources/add", (route) => route.fulfill({ status: 500 }));

    await row.getByRole("button", { name: "Add theverge.com to sources" }).click();

    await expect(row.getByText("Could not add theverge.com to sources", { exact: true })).toBeVisible();
    await expect(row.getByRole("button", { name: "Add theverge.com to sources" })).toBeVisible();

    await page.route("**/api/sources/add", (route) =>
      route.fulfill({ json: { id: fixtures.procrastinator.source.id } }),
    );
    await row.getByRole("button", { name: "Add theverge.com to sources" }).click();

    await expect(row.getByText("Could not add theverge.com to sources", { exact: true })).toBeHidden();
    await expect(row.getByText("Added to sources: theverge.com", { exact: true })).toBeVisible();
  });

  test("shows an error when an article cannot be marked as read", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ status: 412 }));
    await page.route("**/api/articles/unread", async (route) => {
      const response = await route.fetch();

      const json = await response.json();
      const entries = json.data.entries.slice(0, -1);

      await route.fulfill({ response, json: { ...json, data: { ...json.data, entries } } });
    });

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(row.getByText("Could not mark the article as read", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9);
    await expect(row.getByRole("button", { name: "Mark as read" })).toBeVisible();
  });

  test("opens an article with an error when it cannot be marked as read", async ({ context, page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await context.route("https://simonwillison.net/**", (route) => route.fulfill({ body: "" }));
    await page.route("**/api/articles/*/open", (route) => route.fulfill({ status: 200 }));
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ status: 412 }));
    await page.goto("/");

    await page.keyboard.press("j");
    const popup = page.waitForEvent("popup");
    await page.keyboard.press("Shift+O");

    await expect(await popup).toHaveURL("https://simonwillison.net/2026/Oct/22/sqlite-vectors/");
    await expect(row.getByText("Could not mark the article as read", { exact: true })).toBeVisible();
    await expect(row).toHaveAttribute("aria-current", "true");
  });

  test("opens an article once while it is being marked as read", async ({ context, page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await context.route("https://simonwillison.net/**", (route) => route.fulfill({ body: "" }));
    await page.route("**/api/articles/*/open", (route) => route.fulfill({ status: 200 }));
    await page.route("**/api/articles/*/read", () => {});
    await page.goto("/");

    await page.keyboard.press("j");
    const popup = page.waitForEvent("popup");
    await page.keyboard.press("Shift+O");
    await popup;

    await expect(row.getByRole("button", { name: "Mark as read" })).toBeDisabled();

    await page.keyboard.press("Shift+O");
    await page.keyboard.press("j");

    await expect(row).not.toHaveAttribute("aria-current");
    expect(context.pages()).toHaveLength(2);
  });

  test("does not mark an article without comments as read when opening comments", async ({
    context,
    page,
  }) => {
    const row = page.getByRole("listitem", {
      name: "How DNS TTLs actually work (and why your change took 3 hours)",
      exact: true,
    });
    const decisions: Array<string> = [];

    await page.route("**/api/articles/*/{open,read}", (route) => {
      decisions.push(route.request().url());
      return route.fulfill({ status: 412 });
    });
    await page.goto("/");

    await page.keyboard.press("j");
    await page.keyboard.press("j");
    await page.keyboard.press("Shift+C");
    await page.keyboard.press("k");

    await expect(row).not.toHaveAttribute("aria-current");
    await expect(row).toBeVisible();
    expect(decisions).toEqual([]);
    expect(context.pages()).toHaveLength(1);
  });

  test("shows an error when an article cannot be dismissed", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });

    await page.goto("/");
    await page.route("**/api/articles/*/dismiss", (route) => route.fulfill({ status: 412 }));
    await page.route("**/api/articles/unread", async (route) => {
      const response = await route.fetch();

      const json = await response.json();
      const entries = json.data.entries.slice(0, -1);

      await route.fulfill({ response, json: { ...json, data: { ...json.data, entries } } });
    });

    await row.getByRole("button", { name: "Dismiss" }).click();

    await expect(row.getByText("Could not dismiss the article", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9);
    await expect(row.getByRole("button", { name: "Dismiss" })).toBeVisible();
  });

  test("shows an error when undoing fails", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Apple cuts the Vision Pro price again as sales stall",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 1 } }));

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(undo.getByText("Marked as read", { exact: true })).toBeVisible();

    await page.route("**/api/articles/*/restore", (route) => route.fulfill({ status: 412 }));
    await page.route("**/api/articles/unread", async (route) => {
      const response = await route.fetch();

      const json = await response.json();
      const entries = json.data.entries.slice(0, -1);

      await route.fulfill({ response, json: { ...json, data: { ...json.data, entries } } });
    });
    await undo.getByRole("button", { name: "Undo" }).click();

    await expect(undo.getByText("Could not restore the article", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(9);
  });

  test("hides adding to sources for an article from the same site as its source", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "Why I stopped using ORMs", exact: true });

    await page.goto("/");

    await expect(row.getByRole("link", { name: "lobste.rs", exact: true })).toBeVisible();
    await expect(row.getByRole("button", { name: "Add lobste.rs to sources" })).toBeHidden();
  });

  test("hides adding to sources for an article from a site without a feed", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "The euro zone's quiet recovery", exact: true });

    await page.goto("/");

    await expect(row).toBeVisible();
    await expect(row.getByRole("button", { name: "Add economist.com to sources" })).toBeHidden();
  });

  test("opens the source of an article", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await row.getByRole("link", { name: "lobste.rs", exact: true }).click();

    await expect(page).toHaveURL(`/sources/${fixtures.procrastinator.source.id}`);
  });

  test("enters the newspaper selection", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();

    await expect(page.getByText("Select up to 5 articles", { exact: true })).toBeVisible();
    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Newspaper", exact: true })).toBeHidden();
    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeHidden();
    await expect(page.getByRole("checkbox")).toHaveCount(9);
    await expect(page.getByRole("button", { name: "Mark as read" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Send", exact: true })).toBeDisabled();
  });

  test("selects an article for the newspaper by its row", async ({ page }) => {
    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await row.click();

    await expect(row.getByRole("checkbox")).toBeChecked();
    await expect(page.getByText("1 of 5", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send", exact: true })).toBeEnabled();
    await expect(page).toHaveURL("/");

    await row.click();

    await expect(row.getByRole("checkbox")).not.toBeChecked();
    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
  });

  test("shows the newspaper reading time", async ({ page }) => {
    const dns = page.getByRole("checkbox", {
      name: "Add to newspaper: How DNS TTLs actually work (and why your change took 3 hours)",
      exact: true,
    });

    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Vector search in SQLite is now good enough for most side projects",
        exact: true,
      })
      .check();
    await dns.check();
    await page
      .getByRole("checkbox", { name: "Add to newspaper: The euro zone's quiet recovery", exact: true })
      .check();

    await expect(page.getByText("3 of 5", { exact: true })).toBeVisible();
    await expect(page.getByText("17+ min", { exact: true })).toBeVisible();

    await dns.uncheck();

    await expect(page.getByText("17+ min", { exact: true })).toBeHidden();
    await expect(page.getByText("6+ min", { exact: true })).toBeVisible();
  });

  test("hides the newspaper selection for a video", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "Making Architecture Matter", exact: true });

    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();

    await expect(row).toBeVisible();
    await expect(row.getByRole("checkbox")).toHaveCount(0);
  });

  test("limits the newspaper to 5 articles", async ({ page }) => {
    const vector = page.getByRole("checkbox", {
      name: "Add to newspaper: Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });

    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await vector.check();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: How DNS TTLs actually work (and why your change took 3 hours)",
        exact: true,
      })
      .check();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Event sourcing in practice, a decade later: what we learned from running it in production across eleven teams",
        exact: true,
      })
      .check();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Why I stopped using ORMs",
        exact: true,
      })
      .check();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Apple cuts the Vision Pro price again as sales stall",
        exact: true,
      })
      .check();

    await expect(page.getByText("5 of 5", { exact: true })).toBeVisible();
    await expect(page.getByRole("checkbox", { disabled: true })).toHaveCount(4);

    await vector.uncheck();

    await expect(page.getByText("4 of 5", { exact: true })).toBeVisible();
    await expect(page.getByRole("checkbox", { disabled: true })).toHaveCount(0);
  });

  test("ignores pasting a url during the newspaper selection", async ({ page }) => {
    await page.goto("/");

    await page.evaluate(() => navigator.clipboard.writeText("https://example.com/article"));
    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await page.keyboard.press("ControlOrMeta+V");
    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByRole("textbox", { name: "Article URL" })).toHaveValue("");
  });

  test("cancels the newspaper selection", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Vector search in SQLite is now good enough for most side projects",
        exact: true,
      })
      .check();
    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByText("Select up to 5 articles", { exact: true })).toBeHidden();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "Article URL" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Mark as read" })).toHaveCount(10);

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();

    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
  });

  test("downloads the newspaper", async ({ page }) => {
    await page.route("**/api/newspapers/file?*", (route) =>
      route.fulfill({
        status: 200,
        headers: {
          "Content-Type": "text/html",
          "Content-Disposition": 'attachment; filename="articles-2026-10-30-0742.html"',
        },
        body: "",
      }),
    );
    await page.goto("/");
    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Vector search in SQLite is now good enough for most side projects",
        exact: true,
      })
      .check();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download", exact: true }).click();

    expect((await download).suggestedFilename()).toEqual("articles-2026-10-30-0742.html");
    await expect(page.getByText("1 of 5", { exact: true })).toBeVisible();
  });

  test("shows an error when the newspaper cannot be downloaded", async ({ page }) => {
    await page.route("**/api/newspapers/file?*", (route) => route.fulfill({ status: 500 }));
    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Vector search in SQLite is now good enough for most side projects",
        exact: true,
      })
      .check();
    await page.getByRole("button", { name: "Download", exact: true }).click();

    await expect(page.getByText("Could not download the newspaper", { exact: true })).toBeVisible();
    await expect(page.getByText("1 of 5", { exact: true })).toBeVisible();
  });

  test("shows an error when the newspaper cannot be sent", async ({ page }) => {
    await page.route("**/api/newspapers/send", (route) => route.fulfill({ status: 500 }));
    await page.goto("/");

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await page
      .getByRole("checkbox", {
        name: "Add to newspaper: Vector search in SQLite is now good enough for most side projects",
        exact: true,
      })
      .check();
    await page.getByRole("button", { name: "Send", exact: true }).click();

    await expect(page.getByText("Could not send the newspaper", { exact: true })).toBeVisible();
    await expect(page.getByText("1 of 5", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Cancel" }).click();
    await page.getByRole("button", { name: "Newspaper", exact: true }).click();

    await expect(page.getByText("Could not send the newspaper", { exact: true })).toBeHidden();
  });

  test("hides the undo after a timeout", async ({ page }) => {
    await page.clock.install();
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(undo.getByText("Marked as read", { exact: true })).toBeVisible();

    await page.clock.fastForward(5000);

    await expect(undo).toBeHidden();
  });

  test("shows the url in the undo for an article without a title", async ({ page }) => {
    await page.route("**/api/articles/*/dismiss", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", { name: "https://danluu.com/slow-websites-2026/", exact: true });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Dismiss" }).click();

    await expect(undo.getByText("https://danluu.com/slow-websites-2026/", { exact: true })).toBeVisible();
  });

  test("keeps the undo while hovered", async ({ page }) => {
    await page.clock.install();
    await page.route("**/api/articles/*/dismiss", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Dismiss" }).click();
    await undo.hover();
    await page.clock.fastForward(5000);

    await expect(undo.getByText("Dismissed", { exact: true })).toBeVisible();

    await page.mouse.move(0, 0);
    await page.clock.fastForward(5000);

    await expect(undo).toBeHidden();
  });

  test("closes the undo", async ({ page }) => {
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();
    await undo.getByRole("button", { name: "Close" }).click();

    await expect(undo).toBeHidden();
  });

  test("hides the undo when entering the newspaper selection", async ({ page }) => {
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 2 } }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();

    await expect(undo).toBeVisible();

    await page.getByRole("button", { name: "Newspaper", exact: true }).click();
    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(undo).toBeHidden();
  });

  test("shows an error when the article cannot be restored", async ({ page }) => {
    await page.route("**/api/articles/*/read", (route) => route.fulfill({ json: { revision: 2 } }));
    await page.route("**/api/articles/*/restore", (route) => route.fulfill({ status: 500 }));

    const row = page.getByRole("listitem", {
      name: "Vector search in SQLite is now good enough for most side projects",
      exact: true,
    });
    const undo = page.getByRole("region", { name: "Undo" });

    await page.goto("/");

    await row.getByRole("button", { name: "Mark as read" }).click();
    await undo.getByRole("button", { name: "Undo" }).click();

    await expect(undo.getByText("Could not restore the article", { exact: true })).toBeVisible();
  });
});

test.describe("Inbox - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("hides the newspaper send without a delivery email", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Newspaper", exact: true }).click();

    await expect(page.getByText("0 of 5", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send", exact: true })).toBeHidden();
  });

  test("shows the source icon", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://lobste.rs/posts/81", exact: true });

    await page.goto("/");

    await expect(row.getByRole("presentation")).toHaveAttribute(
      "src",
      `/api/sources/${fixtures.reader.sources.mixed.id}/icon`,
    );
    await expect(row.getByRole("presentation")).toHaveJSProperty("naturalWidth", 16);
  });

  test("rejects adding an article from a blacklisted site", async ({ page }) => {
    await page.goto("/");

    await page
      .getByRole("textbox", { name: "Article URL" })
      .fill("https://www.nytimes.com/2026/10/20/article.html");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("This site is blacklisted", { exact: true })).toBeVisible();
  });
});

test.describe("Inbox - hoarder", () => {
  test.use({ storageState: ".auth/hoarder.json" });

  test("shows the first page of unread articles", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(20);
    await expect(page.getByRole("button", { name: "Load more" })).toBeVisible();
  });

  test("loads more unread articles", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(25);
    await expect(page.getByRole("main").getByRole("listitem").nth(20)).toHaveAccessibleName(
      "https://martinfowler.com/posts/21",
    );
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("shows the error when loading more unread articles fails", async ({ page }) => {
    await page.goto("/");
    await page.route("**/api/articles/unread", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByText("Could not load more", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(20);
  });
});
