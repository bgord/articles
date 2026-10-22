import * as v from "valibot";
import * as Newspapers from "+newspapers";

export const newspaperId = v.parse(Newspapers.VO.NewspaperId, "5e7a9c1b-3d2f-4b6e-8a0c-2f4d6b8e0a1c");

export const readingTimeText = "word ".repeat(600);

export const readingTimeTextExact = Array.from({ length: 250 }, () => "word").join("\n\t ");

export const readingTimeTextShort = "  A short note.  ";

export const readingTimeTextBlank = " \n\t ";
