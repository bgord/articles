// cSpell:ignore nytimes Profil Język Tygodniowe podsumowanie Przypomnienie nieprzeczytanych dostawy gazet delet Zapisz Anuluj
import * as fixtures from "../../scripts/seed/fixtures";
import { expect, test } from "./test";

test.describe("Profile - reader", () => {
  test.use({ storageState: ".auth/reader.json" });

  test("shows the account email and the settings sections", async ({ page }) => {
    await page.goto("/profile");

    await expect(page).toHaveTitle("Profile - Articles");
    await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
    await expect(page.getByText(fixtures.reader.email, { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Language" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Weekly summary" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Unread reminder" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Article resurfacing" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "App badge" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Newspaper delivery email" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Title blacklist" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Host blacklist" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Change password" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Delete account" })).toBeVisible();
  });

  test("keeps the weekly summary on by default", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("combobox", { name: "Weekly summary" })).toHaveValue("on");
  });

  test("keeps the unread reminder on by default", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("combobox", { name: "Unread reminder" })).toHaveValue("on");
  });

  test("keeps the article resurfacing on by default", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("combobox", { name: "Article resurfacing" })).toHaveValue("on");
  });

  test("offers enabling the app badge", async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(Notification, "permission", { get: () => "default" }),
    );
    await page.goto("/profile");

    await expect(page.getByText("Show the unread count on the app icon", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Enable", exact: true })).toBeVisible();
  });

  test("enables the app badge", async ({ page, context }) => {
    await page.addInitScript(() =>
      Object.defineProperty(Notification, "permission", { get: () => "default" }),
    );
    await context.grantPermissions(["notifications"]);
    await page.goto("/profile");

    await page.getByRole("button", { name: "Enable", exact: true }).click();

    await expect(page.getByText("The unread count is shown on the app icon", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Enable", exact: true })).toBeHidden();
  });

  test("blocks the app badge when the notification permission is declined", async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(Notification, "permission", { get: () => "default" }),
    );
    await page.goto("/profile");

    await page.getByRole("button", { name: "Enable", exact: true }).click();

    await expect(
      page.getByText("Notifications are blocked, allow them for Articles in system settings", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Enable", exact: true })).toBeHidden();
  });

  test("shows the app badge as blocked when notifications are denied", async ({ page }) => {
    await page.goto("/profile");

    await expect(
      page.getByText("Notifications are blocked, allow them for Articles in system settings", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Enable", exact: true })).toBeHidden();
  });

  test("changes the language", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("combobox", { name: "Language" }).selectOption("pl");

    await expect(page.getByRole("heading", { level: 1, name: "Profil", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Profile" })).toBeHidden();

    await page.reload();

    await expect(page.getByRole("heading", { level: 1, name: "Profil", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Profile" })).toBeHidden();
  });

  test("hides the newspaper delivery email actions until it changes", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("button", { name: "Save", exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Cancel", exact: true })).toBeHidden();

    await page.getByRole("textbox", { name: "Newspaper delivery email" }).fill("reader@kindle.example.com");

    await expect(page.getByRole("button", { name: "Save", exact: true })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Cancel", exact: true })).toBeEnabled();
  });

  test("cancels the newspaper delivery email change", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Newspaper delivery email" }).fill("reader@kindle.example.com");
    await page.getByRole("button", { name: "Cancel", exact: true }).click();

    await expect(page.getByRole("textbox", { name: "Newspaper delivery email" })).toHaveValue("");
    await expect(page.getByRole("button", { name: "Save", exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Cancel", exact: true })).toBeHidden();
  });

  test("rejects an invalid newspaper delivery email", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Newspaper delivery email" }).fill("not-an-email");

    await expect(
      page.getByRole("textbox", { name: "Newspaper delivery email" }).and(page.locator(":invalid")),
    ).toHaveCount(1);

    await page.reload();

    await expect(page.getByRole("textbox", { name: "Newspaper delivery email" })).toHaveValue("");
  });

  test("shows the title blacklist", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("list", { name: "Title blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.reader.titleBlacklist,
    );
    await expect(page.getByText("No words yet", { exact: true })).toBeHidden();
  });

  test("disables adding a title blacklist word until it is typed", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("kubernetes");

    await expect(page.getByRole("button", { name: "Add", exact: true })).toBeEnabled();
  });

  test("rejects a too short title blacklist word", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("k");

    await expect(
      page.getByRole("textbox", { name: "Title blacklist" }).and(page.locator(":invalid")),
    ).toHaveCount(1);
  });

  test("rejects a title blacklist word with punctuation", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("open-source");

    await expect(
      page.getByRole("textbox", { name: "Title blacklist" }).and(page.locator(":invalid")),
    ).toHaveCount(1);
  });

  test("rejects a numeric title blacklist word", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("2024");

    await expect(
      page.getByRole("textbox", { name: "Title blacklist" }).and(page.locator(":invalid")),
    ).toHaveCount(1);
  });

  test("rejects a word already on the title blacklist", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("crypto");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Could not add the word", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("list", { name: "Title blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.reader.titleBlacklist,
    );
  });

  test("shows the error when adding a title blacklist word fails", async ({ page }) => {
    await page.route("**/api/articles/title-blacklist/add", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("kubernetes");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Could not add the word", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("list", { name: "Title blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.reader.titleBlacklist,
    );
  });

  test("hides the title blacklist add error when typing again", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("crypto");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(page.getByText("Could not add the word", { exact: true })).toBeVisible();

    await page.getByRole("textbox", { name: "Title blacklist" }).fill("kubernetes");

    await expect(page.getByText("Could not add the word", { exact: true })).toBeHidden();
  });

  test("shows the error when removing a title blacklist word fails", async ({ page }) => {
    await page.route("**/api/articles/title-blacklist/remove", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("button", { name: "Remove crypto" }).click();

    await expect(page.getByText("Could not remove the word", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Remove crypto" })).toBeVisible();
  });

  test("shows the host blacklist", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("list", { name: "Host blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.reader.hostBlacklist,
    );
    await expect(page.getByText("No sites yet", { exact: true })).toBeHidden();
  });

  test("disables adding a host blacklist site until it is typed", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("button", { name: "Add site", exact: true })).toBeDisabled();

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("ft.com");

    await expect(page.getByRole("button", { name: "Add site", exact: true })).toBeEnabled();
  });

  test("rejects a host blacklist site with www", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("www.ft.com");

    await expect(
      page.getByRole("textbox", { name: "Host blacklist" }).and(page.locator(":invalid")),
    ).toHaveCount(1);
  });

  test("rejects a host blacklist site without a dot", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("localhost");

    await expect(
      page.getByRole("textbox", { name: "Host blacklist" }).and(page.locator(":invalid")),
    ).toHaveCount(1);
  });

  test("rejects a host blacklist site given as a url", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("https://ft.com/world");

    await expect(
      page.getByRole("textbox", { name: "Host blacklist" }).and(page.locator(":invalid")),
    ).toHaveCount(1);
  });

  test("rejects a site already on the host blacklist", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("nytimes.com");
    await page.getByRole("button", { name: "Add site", exact: true }).click();

    await expect(page.getByText("Could not add the site", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("list", { name: "Host blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.reader.hostBlacklist,
    );
  });

  test("shows the error when adding a host blacklist site fails", async ({ page }) => {
    await page.route("**/api/articles/host-blacklist/add", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("ft.com");
    await page.getByRole("button", { name: "Add site", exact: true }).click();

    await expect(page.getByText("Could not add the site", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("list", { name: "Host blacklist" }).getByRole("listitem")).toHaveText(
      fixtures.reader.hostBlacklist,
    );
  });

  test("hides the host blacklist add error when typing again", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("nytimes.com");
    await page.getByRole("button", { name: "Add site", exact: true }).click();

    await expect(page.getByText("Could not add the site", { exact: true })).toBeVisible();

    await page.getByRole("textbox", { name: "Host blacklist" }).fill("ft.com");

    await expect(page.getByText("Could not add the site", { exact: true })).toBeHidden();
  });

  test("shows the error when removing a host blacklist site fails", async ({ page }) => {
    await page.route("**/api/articles/host-blacklist/remove", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("button", { name: "Remove nytimes.com" }).click();

    await expect(page.getByText("Could not remove the site", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("button", { name: "Remove nytimes.com" })).toBeVisible();
  });

  test("blocks deleting the account until delete is typed", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("button", { name: "Continue" }).click();

    await expect(
      page.getByRole("dialog", { name: "Delete account" }).getByRole("button", { name: "Delete account" }),
    ).toBeDisabled();

    await page.getByLabel("Type “delete” to confirm").fill("delet");

    await expect(
      page.getByRole("dialog", { name: "Delete account" }).getByRole("button", { name: "Delete account" }),
    ).toBeDisabled();

    await page.getByLabel("Type “delete” to confirm").fill("delete");

    await expect(
      page.getByRole("dialog", { name: "Delete account" }).getByRole("button", { name: "Delete account" }),
    ).toBeEnabled();
  });

  test("shows the error when saving the weekly summary fails", async ({ page }) => {
    await page.route("**/api/preferences/weekly-summary/update", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("combobox", { name: "Weekly summary" }).selectOption("off");

    await expect(page.getByText("Could not save the preference", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("combobox", { name: "Weekly summary" })).toHaveValue("on");
  });

  test("shows the error when saving the unread reminder fails", async ({ page }) => {
    await page.route("**/api/preferences/unread-reminder/update", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("combobox", { name: "Unread reminder" }).selectOption("off");

    await expect(page.getByText("Could not save the preference", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("combobox", { name: "Unread reminder" })).toHaveValue("on");
  });

  test("shows the error when saving the article resurfacing fails", async ({ page }) => {
    await page.route("**/api/preferences/article-resurfacing/update", (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.goto("/profile");

    await page.getByRole("combobox", { name: "Article resurfacing" }).selectOption("off");

    await expect(page.getByText("Could not save the preference", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("combobox", { name: "Article resurfacing" })).toHaveValue("on");
  });

  test("shows the error when saving the newspaper delivery email fails", async ({ page }) => {
    await page.route("**/api/preferences/newspaper-delivery-email/update", (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "Newspaper delivery email" }).fill("reader@kindle.example.com");
    await page.getByRole("button", { name: "Save", exact: true }).click();

    await expect(page.getByText("Could not save the email", { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("textbox", { name: "Newspaper delivery email" })).toHaveValue("");
  });

  test("shows the error when sending the password reset link fails", async ({ page }) => {
    await page.route("**/api/auth/request-password-reset", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("button", { name: "Send reset link" }).click();

    await expect(page.getByText("Could not send the reset link", { exact: true })).toBeVisible();
    await expect(page.getByText("Check your inbox", { exact: true })).toBeHidden();
  });

  test("shows the error when deleting the account fails", async ({ page }) => {
    await page.route("**/api/auth/delete-user", (route) => route.fulfill({ status: 500 }));
    await page.goto("/profile");

    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Type “delete” to confirm").fill("delete");
    await page
      .getByRole("dialog", { name: "Delete account" })
      .getByRole("button", { name: "Delete account" })
      .click();

    await expect(page.getByText("Could not delete the account", { exact: true })).toBeVisible();
    await expect(page).toHaveURL("/profile");
  });
});

test.describe("Profile - empty", () => {
  test.use({ storageState: ".auth/empty.json" });

  test("shows the empty title blacklist", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByText("No words yet", { exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Title blacklist" })).toBeHidden();
  });

  test("shows the empty host blacklist", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByText("No sites yet", { exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Host blacklist" })).toBeHidden();
  });
});

test.describe("Profile - polyglot", () => {
  test.use({ storageState: ".auth/polyglot.json" });

  test("shows the seeded preferences", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("heading", { level: 1, name: "Profil", exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Język" })).toHaveValue("pl");
    await expect(page.getByRole("combobox", { name: "Tygodniowe podsumowanie" })).toHaveValue("off");
    await expect(page.getByRole("combobox", { name: "Przypomnienie o nieprzeczytanych" })).toHaveValue("off");
    await expect(page.getByRole("textbox", { name: "E-mail do dostawy gazet" })).toHaveValue(
      fixtures.polyglot.newspaperDeliveryEmail,
    );
  });

  test("hides the seeded newspaper delivery email actions until it changes", async ({ page }) => {
    await page.goto("/profile");

    await expect(page.getByRole("button", { name: "Zapisz", exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Anuluj", exact: true })).toBeHidden();

    await page.getByRole("textbox", { name: "E-mail do dostawy gazet" }).fill("other@kindle.example.com");
    await page.getByRole("button", { name: "Anuluj", exact: true }).click();

    await expect(page.getByRole("textbox", { name: "E-mail do dostawy gazet" })).toHaveValue(
      fixtures.polyglot.newspaperDeliveryEmail,
    );
    await expect(page.getByRole("button", { name: "Anuluj", exact: true })).toBeHidden();
  });
});
