import type * as bg from "@bgord/bun";
import type { ArticleResurfacingPreference } from "+preferences/value-objects";

export type ArticleResurfacingOHQ = bg.Preferences.OHQ.PreferencePort<typeof ArticleResurfacingPreference>;
