// cSpell:ignore jvns
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Source - reader-source-mutation", () => {
  test.use({ storageState: ".auth/reader-source-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("removes the source from its page", async ({ page }) => {
    await page.goto(`/sources/${fixtures.readerSourceMutation.sources.sparse.id}`);

    await page.getByRole("button", { name: "More actions", exact: true }).click();
    await page.getByRole("menuitem", { name: "Remove", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Remove source" })
      .getByRole("button", { name: "Remove", exact: true })
      .click();

    await expect(page).toHaveURL("/sources");
    await expect(page.getByRole("button", { name: "Remove jvns.ca" })).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Sources 1", exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Remove jvns.ca" })).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Sources 1", exact: true })).toBeVisible();
  });

  test("hides the removed source", async ({ page }) => {
    await page.goto(`/sources/${fixtures.readerSourceMutation.sources.sparse.id}`);

    await expect(page.getByRole("heading", { level: 1, name: "Source not found" })).toBeVisible();
    await expect(page.getByText("jvns.ca")).toBeHidden();
  });
});
