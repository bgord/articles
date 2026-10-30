import { expect, test } from "./test";

test.describe("Newspapers - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("shows the newspapers empty state", async ({ page }) => {
    await page.goto("/newspapers");

    await expect(page).toHaveTitle("Newspapers - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "Newspapers", exact: true })).toBeVisible();
    await expect(page.getByText("No newspapers yet", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Newspapers you send from the inbox show up here", { exact: true }),
    ).toBeVisible();
  });

  test("opens the newspapers from the navigation", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("navigation").getByRole("link", { name: "Newspapers" }).click();

    await expect(page).toHaveURL("/newspapers");
    await expect(page.getByRole("heading", { level: 1, name: "Newspapers", exact: true })).toBeVisible();
  });
});

test.describe("Newspapers - subscriber", () => {
  test.use({ storageState: ".auth/subscriber.json" });

  test("shows a page of newspapers", async ({ page }) => {
    await page.goto("/newspapers");

    await expect(page.getByRole("heading", { level: 1, name: "Newspapers 12", exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("group")).toHaveCount(10);
    await expect(page.getByText("No newspapers yet", { exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Load more" })).toBeVisible();
  });

  test("shows the articles of a sent newspaper", async ({ page }) => {
    await page.goto("/newspapers");

    await page.getByText("1 skipped", { exact: true }).click();

    await expect(page.getByRole("link", { name: "A chain reaction", exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "The euro zone's quiet recovery", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Skipped", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "https://danluu.com/cocktail-ideas/", exact: true }),
    ).toBeVisible();
  });

  test("shows why a newspaper failed", async ({ page }) => {
    await page.goto("/newspapers");

    await expect(page.getByRole("note")).toHaveText([
      "No delivery email",
      "No readable articles",
      "Sending timed out",
      "Sending failed",
    ]);
  });

  test("loads more newspapers", async ({ page }) => {
    await page.goto("/newspapers");

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByRole("main").getByRole("group")).toHaveCount(12);
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("shows an error when more newspapers cannot be loaded", async ({ page }) => {
    await page.goto("/newspapers");
    await page.route("**/api/newspapers", (route) => route.fulfill({ status: 500 }));

    await page.getByRole("button", { name: "Load more" }).click();

    await expect(page.getByText("Could not load more", { exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("group")).toHaveCount(10);
  });

  test("shows a toast when a newspaper fails", async ({ page }) => {
    await page.route("**/api/sse", (route) =>
      route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
        body: `event: NEWSPAPER_FAILED_EVENT\ndata: ${JSON.stringify({ name: "NEWSPAPER_FAILED_EVENT", payload: { reason: "newspaper.has.readable.articles" } })}\n\n`,
      }),
    );
    await page.goto("/");

    await page.getByRole("link", { name: "Show", exact: true }).click();

    await expect(page).toHaveURL("/newspapers");
    await expect(page.getByRole("region", { name: "Newspaper not sent", exact: true })).toBeHidden();
  });

  test("closes the newspaper failure toast", async ({ page }) => {
    await page.route("**/api/sse", (route) =>
      route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
        body: `event: NEWSPAPER_FAILED_EVENT\ndata: ${JSON.stringify({ name: "NEWSPAPER_FAILED_EVENT", payload: { reason: "newspaper.failed" } })}\n\n`,
      }),
    );
    await page.goto("/");
    const toast = page.getByRole("region", { name: "Newspaper not sent", exact: true });

    await expect(toast.getByText("Sending failed", { exact: true })).toBeVisible();
    await toast.getByRole("button", { name: "Close", exact: true }).click();

    await expect(toast).toBeHidden();
  });

  test("refreshes the inbox when a newspaper is sent", async ({ page }) => {
    await page.route("**/api/sse", (route) =>
      route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
        body: `event: NEWSPAPER_SENT_EVENT\ndata: ${JSON.stringify({ name: "NEWSPAPER_SENT_EVENT", payload: { articleIds: ["a", "b"] } })}\n\n`,
      }),
    );
    const refresh = page.waitForRequest("**/api/articles/unread");

    await page.goto("/");

    expect((await refresh).method()).toEqual("QUERY");
  });

  test("shows a toast when a newspaper is sent", async ({ page }) => {
    await page.route("**/api/sse", (route) =>
      route.fulfill({
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
        body: `event: NEWSPAPER_SENT_EVENT\ndata: ${JSON.stringify({ name: "NEWSPAPER_SENT_EVENT", payload: { articleIds: ["a", "b"] } })}\n\n`,
      }),
    );
    await page.goto("/");
    const toast = page.getByRole("region", { name: "Newspaper sent", exact: true });

    await expect(toast.getByText("2 articles", { exact: true })).toBeVisible();
    await toast.getByRole("button", { name: "Close", exact: true }).click();

    await expect(toast).toBeHidden();
  });
});
