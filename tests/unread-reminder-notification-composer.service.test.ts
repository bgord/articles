import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Notifications from "+notifications";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("UnreadReminderNotificationComposer", async () => {
  const di = await bootstrap();
  const translations = await di.Tools.TranslationsProvider.getTranslationsFor("en");
  const composer = new Notifications.Services.UnreadReminderNotificationComposer(
    di.Env.BETTER_AUTH_URL,
    bg.TranslatorService.use(translations, "en"),
  );

  test("compose", () => {
    const notification = composer.compose(mocks.unreadArticleCount);

    expect(notification).toEqual({
      subject: v.parse(bg.MailerSubject, "10 unread articles in Articles"),
      content: mocks.unreadReminderNotificationContent,
    });
  });
});
