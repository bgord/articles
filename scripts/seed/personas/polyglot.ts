import * as tools from "@bgord/tools";
import * as Preferences from "+preferences";
import type { BootstrapType } from "+infra/bootstrap";
import { createAccount } from "../account";
import type * as fixtures from "../fixtures";
import { setLanguage, setNewspaperDeliveryEmail, setUnreadReminder, setWeeklySummary } from "../preferences";

export async function seedPolyglot(di: BootstrapType, persona: typeof fixtures.polyglot) {
  const userId = await createAccount(di, persona.email);

  await di.Adapters.System.Sleeper.wait(tools.Duration.Ms(1));

  await setLanguage(di, userId, persona.language);
  await setWeeklySummary(di, userId, Preferences.VO.WeeklySummaryOptions.off);
  await setUnreadReminder(di, userId, Preferences.VO.UnreadReminderOptions.off);
  await setNewspaperDeliveryEmail(di, userId, persona.newspaperDeliveryEmail);

  console.log(`[✓] ${persona.email} language, weekly summary, unread reminder and delivery email set`);
}
