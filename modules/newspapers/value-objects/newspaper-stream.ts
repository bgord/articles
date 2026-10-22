import * as bg from "@bgord/bun";
import * as v from "valibot";
import type { NewspaperIdType } from "./newspaper-id";

export const NewspaperStream = {
  of: (newspaperId: NewspaperIdType) => v.parse(bg.EventStream, `newspaper_${newspaperId}`),
};
