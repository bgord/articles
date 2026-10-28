import type * as bg from "@bgord/bun";
import type * as Auth from "+auth";

export type UnreadReminderNotificationContent = Auth.Services.CallToActionNotificationContent;

export type UnreadReminderEmailRenderer = {
  render(content: UnreadReminderNotificationContent): Promise<bg.MailerContentHtmlType>;
};
