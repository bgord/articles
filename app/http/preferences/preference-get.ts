import * as bg from "@bgord/bun";
import type { EndpointContract, TypedEndpoint } from "../endpoint";

type Definition = bg.Preferences.VO.PreferenceDefinitionType;

type Output<D extends Definition> = Record<D["field"], bg.Preferences.VO.PreferenceValueType<D>>;

export const PreferenceGet = <D extends Definition>(
  definition: bg.Preferences.VO.PreferenceDefinitionValidType<D>,
  deps: Parameters<typeof bg.Preferences.HTTP.GetPreference<D>>[1],
): TypedEndpoint<EndpointContract, Output<D>> => bg.Preferences.HTTP.GetPreference<D>(definition, deps);
