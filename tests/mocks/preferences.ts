import * as v from "valibot";
import * as Preferences from "+preferences";

export const newspaperDeliveryEmail = v.parse(Preferences.VO.NewspaperDeliveryEmail, "reader@kindle.com");
