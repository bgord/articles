import * as bg from "@bgord/bun";
import type * as v from "valibot";
import type { TypedEndpoint } from "../endpoint";

type Definition = bg.Preferences.VO.PreferenceDefinitionType & {
  readonly schema: v.GenericSchema<any, string>;
};

type Contract<D extends Definition> = { body: Record<D["field"], D["schema"]> };

export const PreferenceUpdate = <D extends Definition>(
  definition: bg.Preferences.VO.PreferenceDefinitionValidType<D>,
  deps: Parameters<typeof bg.Preferences.HTTP.UpdatePreference<D>>[1],
): TypedEndpoint<Contract<D>, void> => bg.Preferences.HTTP.UpdatePreference<D>(definition, deps);
