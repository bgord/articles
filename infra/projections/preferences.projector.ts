import * as bg from "@bgord/bun";
import * as Preferences from "+preferences";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type AcceptedEvent =
  | bg.Preferences.Events.UserLanguageSetEventType
  | Preferences.Events.WeeklySummarySetEventType
  | Preferences.Events.UnreadReminderSetEventType
  | Preferences.Events.NewspaperDeliveryEmailSetEventType;

type Dependencies = {
  EventBus: bg.EventBusPort<AcceptedEvent>;
  EventHandler: bg.EventHandlerStrategy;
};

export class PreferencesProjector {
  constructor(deps: Dependencies) {
    deps.EventBus.on(
      bg.Preferences.Events.USER_LANGUAGE_SET_EVENT,
      deps.EventHandler.handle(this.onUserLanguageSetEvent.bind(this)),
    );
    deps.EventBus.on(
      Preferences.Events.WEEKLY_SUMMARY_SET_EVENT,
      deps.EventHandler.handle(this.onWeeklySummarySetEvent.bind(this)),
    );
    deps.EventBus.on(
      Preferences.Events.UNREAD_REMINDER_SET_EVENT,
      deps.EventHandler.handle(this.onUnreadReminderSetEvent.bind(this)),
    );
    deps.EventBus.on(
      Preferences.Events.NEWSPAPER_DELIVERY_EMAIL_SET_EVENT,
      deps.EventHandler.handle(this.onNewspaperDeliveryEmailSetEvent.bind(this)),
    );
  }

  async onUserLanguageSetEvent(event: bg.Preferences.Events.UserLanguageSetEventType) {
    await db
      .insert(Schema.userPreferences)
      .values({
        userId: event.payload.userId,
        preference: "language",
        value: event.payload.language,
        updatedAt: event.createdAt,
      })
      .onConflictDoUpdate({
        target: [Schema.userPreferences.userId, Schema.userPreferences.preference],
        set: { value: event.payload.language, updatedAt: event.createdAt },
      });
  }

  async onWeeklySummarySetEvent(event: Preferences.Events.WeeklySummarySetEventType) {
    await db
      .insert(Schema.userPreferences)
      .values({
        userId: event.payload.userId,
        preference: "weekly_summary",
        value: event.payload.weeklySummary,
        updatedAt: event.createdAt,
      })
      .onConflictDoUpdate({
        target: [Schema.userPreferences.userId, Schema.userPreferences.preference],
        set: { value: event.payload.weeklySummary, updatedAt: event.createdAt },
      });
  }

  async onUnreadReminderSetEvent(event: Preferences.Events.UnreadReminderSetEventType) {
    await db
      .insert(Schema.userPreferences)
      .values({
        userId: event.payload.userId,
        preference: "unread_reminder",
        value: event.payload.unreadReminder,
        updatedAt: event.createdAt,
      })
      .onConflictDoUpdate({
        target: [Schema.userPreferences.userId, Schema.userPreferences.preference],
        set: { value: event.payload.unreadReminder, updatedAt: event.createdAt },
      });
  }

  async onNewspaperDeliveryEmailSetEvent(event: Preferences.Events.NewspaperDeliveryEmailSetEventType) {
    await db
      .insert(Schema.userPreferences)
      .values({
        userId: event.payload.userId,
        preference: "newspaper_delivery_email",
        value: event.payload.newspaperDeliveryEmail,
        updatedAt: event.createdAt,
      })
      .onConflictDoUpdate({
        target: [Schema.userPreferences.userId, Schema.userPreferences.preference],
        set: { value: event.payload.newspaperDeliveryEmail, updatedAt: event.createdAt },
      });
  }
}
