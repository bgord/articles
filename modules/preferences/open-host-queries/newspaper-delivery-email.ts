import type * as bg from "@bgord/bun";
import type { NewspaperDeliveryEmailPreference } from "+preferences/value-objects";

export type NewspaperDeliveryEmailOHQ = bg.Preferences.OHQ.PreferencePort<
  typeof NewspaperDeliveryEmailPreference
>;
