import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type { BootstrapType } from "+infra/bootstrap";
import { createAccount } from "../account";
import { now, withClock } from "../clock";
import type * as fixtures from "../fixtures";
import { addNewspaper } from "../newspapers";

export async function seedSubscriber(di: BootstrapType, persona: typeof fixtures.subscriber) {
  const userId = await createAccount(di, persona.email);

  for (const newspaper of persona.newspapers) {
    await withClock(new bg.ClockFixedAdapter(now.subtract(tools.Duration.Ms(newspaper.createdAgo))), () =>
      addNewspaper(di, userId, newspaper),
    );
  }

  console.log(`[✓] ${persona.email} newspapers scheduled, sent and failed`);
}
