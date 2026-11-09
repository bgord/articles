import type * as bg from "@bgord/bun";
import type * as Auth from "+auth";

export type UnreadReminderEmailRenderer = {
  render(content: Auth.Services.CallToActionNotificationContent): Promise<bg.MailerContentHtmlType>;
};
