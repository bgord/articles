import type * as bg from "@bgord/bun";
import type { UnreadReminderPreference } from "+preferences/value-objects";

export type UnreadReminderOHQ = bg.Preferences.OHQ.PreferencePort<typeof UnreadReminderPreference>;
