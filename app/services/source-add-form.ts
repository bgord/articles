import { SourceUrlMax } from "../../modules/sources/value-objects/source-url.validation";

export const Form = {
  url: { pattern: { max: SourceUrlMax }, field: { name: "sourceUrl" } },
};
