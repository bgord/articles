import * as tools from "@bgord/tools";
import * as v from "valibot";
import { NewspaperId } from "../../modules/newspapers/value-objects/newspaper-id";

export const NewspaperCursorError = { invalid: "newspaper.cursor.invalid" };

export const NewspaperCursor = v.object(
  { createdAt: tools.TimestampValue, id: NewspaperId },
  NewspaperCursorError.invalid,
);
