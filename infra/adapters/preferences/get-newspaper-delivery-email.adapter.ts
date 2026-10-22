import { and, eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Auth from "+auth";
import * as Preferences from "+preferences";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetNewspaperDeliveryEmailQueryDrizzle implements Preferences.Queries.GetNewspaperDeliveryEmail {
  async execute(userId: Auth.VO.UserIdType): Promise<Preferences.VO.NewspaperDeliveryEmailType | null> {
    const row = await db.query.userPreferences.findFirst({
      where: and(
        eq(Schema.userPreferences.userId, userId),
        eq(Schema.userPreferences.preference, "newspaper_delivery_email"),
      ),
      columns: { value: true },
    });

    if (!row) return null;
    return v.parse(Preferences.VO.NewspaperDeliveryEmail, row.value);
  }
}

export const GetNewspaperDeliveryEmailQuery = new GetNewspaperDeliveryEmailQueryDrizzle();
