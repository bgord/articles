// cSpell:ignore jvns
import { expect, test } from "./test";

test.describe("Sources - empty-mutation", () => {
  test.use({ storageState: ".auth/empty-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("adds the first source", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://example.com/feed.xml", exact: true });

    await page.goto("/sources");

    await page.getByRole("textbox", { name: "Feed URL" }).fill("https://example.com/feed.xml");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(row.getByText("No articles yet", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Sources 1", exact: true })).toBeVisible();
    await expect(page.getByText("No sources yet", { exact: true })).toBeHidden();
    await expect(page.getByRole("textbox", { name: "Feed URL" })).toHaveValue("");

    await page.reload();

    await expect(row.getByText("No articles yet", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Sources 1", exact: true })).toBeVisible();
  });

  test("rejects adding the same source again", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("textbox", { name: "Feed URL" }).fill("https://example.com/feed.xml");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("This source is already added", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { level: 1, name: "Sources 1", exact: true })).toBeVisible();
  });
});

test.describe("Sources - reader-mutation", () => {
  test.use({ storageState: ".auth/reader-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("removes a source", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("button", { name: "Remove jvns.ca" }).click();
    await page
      .getByRole("dialog", { name: "Remove source" })
      .getByRole("button", { name: "Remove", exact: true })
      .click();

    await expect(page.getByRole("dialog", { name: "Remove source" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Remove jvns.ca" })).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Sources 1", exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Remove jvns.ca" })).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Sources 1", exact: true })).toBeVisible();
  });

  test("shows the removed source of an archived article without a link", async ({ page }) => {
    const row = page.getByRole("listitem", { name: "https://jvns.ca/posts/1", exact: true });

    await page.goto("/archive");

    await expect(row.getByText("jvns.ca", { exact: true })).toBeVisible();
    await expect(row.getByRole("link", { name: "jvns.ca", exact: true })).toBeHidden();
  });

  test("removes the last source", async ({ page }) => {
    await page.goto("/sources");

    await page.getByRole("button", { name: "Remove overreacted.io" }).click();
    await page
      .getByRole("dialog", { name: "Remove source" })
      .getByRole("button", { name: "Remove", exact: true })
      .click();

    await expect(page.getByText("No sources yet", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByText("No sources yet", { exact: true })).toBeVisible();
  });
});
