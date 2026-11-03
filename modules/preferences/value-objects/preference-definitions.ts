import { ArticleResurfacingPreference } from "./article-resurfacing";
import { NewspaperDeliveryEmailPreference } from "./newspaper-delivery-email";
import { UnreadReminderPreference } from "./unread-reminder";
import { WeeklySummaryPreference } from "./weekly-summary";

// Stryker disable ArrayDeclaration: wiring constant consumed only by infra
export const PreferenceDefinitions = [
  WeeklySummaryPreference,
  UnreadReminderPreference,
  ArticleResurfacingPreference,
  NewspaperDeliveryEmailPreference,
];
// Stryker restore ArrayDeclaration
