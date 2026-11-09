import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Newspapers from "+newspapers";
import * as Notifications from "+notifications";
import { bootstrap } from "+infra/bootstrap";

describe("NewspaperFailureNotificationComposer", async () => {
  const di = await bootstrap();
  const translations = await di.Tools.TranslationsProvider.getTranslationsFor("en");
  const composer = new Notifications.Services.NewspaperFailureNotificationComposer(
    di.Env.BETTER_AUTH_URL,
    bg.TranslatorService.use(translations, "en"),
  );

  test("compose", () => {
    const notification = composer.compose(Newspapers.VO.NewspaperFailureReasonOptions.unspecified);

    expect(notification).toEqual({
      subject: v.parse(bg.MailerSubject, "Newspaper not sent"),
      content: {
        intro: "Your newspaper couldn't be sent.",
        cta: "Open Articles",
        url: "http://localhost:3000",
        note: "Sent when a newspaper fails.",
      },
    });
  });

  test("compose - missing delivery email", () => {
    const notification = composer.compose(Newspapers.VO.NewspaperFailureReasonOptions.missing_delivery_email);

    expect(notification.content.intro).toEqual(
      "Your newspaper wasn't sent because no delivery email is set.",
    );
  });

  test("compose - no readable articles", () => {
    const notification = composer.compose(Newspapers.VO.NewspaperFailureReasonOptions.no_readable_articles);

    expect(notification.content.intro).toEqual(
      "Your newspaper wasn't sent because none of its articles could be read.",
    );
  });

  test("compose - outside reservation window", () => {
    const notification = composer.compose(
      Newspapers.VO.NewspaperFailureReasonOptions.outside_reservation_window,
    );

    expect(notification.content.intro).toEqual("Your newspaper wasn't sent in time.");
  });
});
