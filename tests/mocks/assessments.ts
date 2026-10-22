import * as v from "valibot";
import * as Assessments from "+assessments";
import { articleId, articleListItem } from "./articles";

export const articleInterest = v.parse(Assessments.VO.Probability, 0.8);

export const articleInterests = new Map([[articleId, articleInterest]]);

export const articleUnreadItem = { ...articleListItem, interest: articleInterest };

export const articleUnreadItemWithoutInterest = { ...articleListItem, interest: null };
