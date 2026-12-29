import * as v from "valibot";

export class TextClip {
  static to<T>(schema: v.GenericSchema<string, T>, value: string | undefined, max: number): T | undefined {
    if (value === undefined) return undefined;

    const result = v.safeParse(schema, value.replaceAll(/\s+/g, " ").trim().slice(0, max));

    return result.success ? result.output : undefined;
  }
}
