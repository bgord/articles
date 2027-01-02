import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type { TypedEndpoint } from "../endpoint";

export const UserLanguageUpdate = (
  deps: Parameters<typeof bg.Preferences.HTTP.UpdateUserLanguage>[0],
): TypedEndpoint<{ body: { language: typeof tools.Language } }, void> =>
  bg.Preferences.HTTP.UpdateUserLanguage(deps);
