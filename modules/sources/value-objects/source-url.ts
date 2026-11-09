import * as v from "valibot";
import { SourceHost, type SourceHostType } from "./source-host";
import { SourceUrlValue, type SourceUrlValueType } from "./source-url-value";

export type SourceUrlPartsType = {
  full: SourceUrlValueType;
  host: SourceHostType;
  path: string;
  initial: string;
};

export class SourceUrl {
  private constructor(private readonly value: SourceUrlValueType) {}

  static fromValue(value: SourceUrlValueType): SourceUrl {
    return new SourceUrl(value);
  }

  get(): SourceUrlValueType {
    return this.value;
  }

  host(): SourceHostType {
    return v.parse(SourceHost, new URL(this.value).hostname);
  }

  path(): string {
    const { pathname, search } = new URL(this.value);

    return pathname + search;
  }

  origin(): SourceUrlValueType {
    return v.parse(SourceUrlValue, new URL(this.value).origin);
  }

  parts(): SourceUrlPartsType {
    const host = this.host();

    return { full: this.get(), host, path: this.path(), initial: host.charAt(0).toUpperCase() };
  }
}
