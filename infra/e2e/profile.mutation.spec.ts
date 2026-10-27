// cSpell:ignore Tygodniowe podsumowanie Przypomnienie nieprzeczytanych dostawy gazet Zapisz Wyloguj
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Profile - polyglot-mutation", () => {
  test.use({ storageState: ".auth/polyglot-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("turns the weekly summary on", async ({ page }) => {
    await page.goto("/profile");

    const updated = page.waitForResponse("**/api/preferences/weekly-summary/update");
    await page.getByRole("combobox", { name: "Tygodniowe podsumowanie" }).selectOption("on");
    await updated;

    await page.reload();

    await expect(page.getByRole("combobox", { name: "Tygodniowe podsumowanie" })).toHaveValue("on");
  });

  test("turns the unread reminder on", async ({ page }) => {
    await page.goto("/profile");

    const updated = page.waitForResponse("**/api/preferences/unread-reminder/update");
    await page.getByRole("combobox", { name: "Przypomnienie o nieprzeczytanych" }).selectOption("on");
    await updated;

    await page.reload();

    await expect(page.getByRole("combobox", { name: "Przypomnienie o nieprzeczytanych" })).toHaveValue("on");
  });

  test("changes the newspaper delivery email", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "E-mail do dostawy gazet" }).fill("changed@kindle.example.com");
    const updated = page.waitForResponse("**/api/preferences/newspaper-delivery-email/update");
    await page.getByRole("button", { name: "Zapisz", exact: true }).click();
    await updated;

    await page.reload();

    await expect(page.getByRole("textbox", { name: "E-mail do dostawy gazet" })).toHaveValue(
      "changed@kindle.example.com",
    );
  });

  test("signs out", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("button", { name: "Wyloguj się" }).click();

    await expect(page).toHaveURL("/public/login.html");

    await page.goto("/");

    await expect(page).toHaveURL("/public/login.html");
  });
});

test.describe("Profile - reader-mutation", () => {
  test.use({ storageState: ".auth/reader-mutation.json" });
  test.describe.configure({ mode: "serial" });

  test("adds a word to the title blacklist", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("Kubernetes");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByRole("button", { name: "Remove kubernetes" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Title blacklist" })).toHaveValue("");

    await page.reload();

    await expect(page.getByRole("list", { name: "Title blacklist" }).getByRole("listitem")).toHaveText([
      "kubernetes",
      ...fixtures.readerMutation.titleBlacklist,
    ]);
  });

  test("removes a word from the title blacklist", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("button", { name: "Remove kubernetes" }).click();

    await expect(page.getByRole("button", { name: "Remove kubernetes" })).toBeHidden();

    await page.reload();

    await expect(page.getByRole("list", { name: "Title blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.readerMutation.titleBlacklist,
    );
  });

  test("adds a site to the host blacklist", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("FT.com");
    await page.getByRole("button", { name: "Add site", exact: true }).click();

    await expect(page.getByRole("button", { name: "Remove ft.com" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Host blacklist" })).toHaveValue("");

    await page.reload();

    await expect(page.getByRole("list", { name: "Host blacklist" }).getByRole("listitem")).toHaveText([
      "ft.com",
      ...fixtures.readerMutation.hostBlacklist,
    ]);
  });

  test("removes a site from the host blacklist", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("button", { name: "Remove ft.com" }).click();

    await expect(page.getByRole("button", { name: "Remove ft.com" })).toBeHidden();

    await page.reload();

    await expect(page.getByRole("list", { name: "Host blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.readerMutation.hostBlacklist,
    );
  });
});

test.describe("Profile - disposable", () => {
  test.use({ storageState: ".auth/disposable.json" });
  test.describe.configure({ mode: "serial" });

  test("deletes the account", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Type “delete” to confirm").fill("delete");
    await page
      .getByRole("dialog", { name: "Delete account" })
      .getByRole("button", { name: "Delete account" })
      .click();

    await expect(page).toHaveURL("/public/login.html");
    await expect(page).toHaveTitle("Login - Articles");
  });

  test("rejects signing in to the deleted account", async ({ page }) => {
    await page.goto("/public/login.html");

    await page.getByLabel("Email").fill(fixtures.disposable.email);
    await page.getByLabel("Password").fill(fixtures.password);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByText("Something went wrong", { exact: true })).toBeVisible();
  });
});
