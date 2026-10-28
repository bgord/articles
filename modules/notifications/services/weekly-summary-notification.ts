import type * as bg from "@bgord/bun";
import type { WeeklySummaryTile } from "./weekly-summary-tiles";

export type WeeklySummaryNotificationContent = {
  title: string;
  tiles: ReadonlyArray<WeeklySummaryTile>;
  footer: { before: string; link: string; after: string; url: string };
  signature: string;
};

export type WeeklySummaryEmailRenderer = {
  render(content: WeeklySummaryNotificationContent): Promise<bg.MailerContentHtmlType>;
};
