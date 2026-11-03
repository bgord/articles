import * as bg from "@bgord/bun";
import * as Preferences from "+preferences";
import { PreferenceReader } from "./preference-reader.adapter";
import { PreferenceWriter } from "./preference-writer.adapter";
import { createUserLanguageOHQ } from "./user-language-ohq.adapter";
import { UserLanguageQuery } from "./user-language-query.adapter";

export function createPreferencesAdapters() {
  return {
    UserLanguageQuery,
    UserLanguageOHQ: createUserLanguageOHQ({ UserLanguageQuery }),
    PreferenceReader,
    PreferenceWriter,
    WeeklySummaryOHQ: new bg.Preferences.OHQ.PreferenceAdapter(
      Preferences.VO.WeeklySummaryPreference,
      PreferenceReader,
    ),
    UnreadReminderOHQ: new bg.Preferences.OHQ.PreferenceAdapter(
      Preferences.VO.UnreadReminderPreference,
      PreferenceReader,
    ),
    ArticleResurfacingOHQ: new bg.Preferences.OHQ.PreferenceAdapter(
      Preferences.VO.ArticleResurfacingPreference,
      PreferenceReader,
    ),
    NewspaperDeliveryEmailOHQ: new bg.Preferences.OHQ.PreferenceAdapter(
      Preferences.VO.NewspaperDeliveryEmailPreference,
      PreferenceReader,
    ),
  };
}
