import type * as bg from "@bgord/bun";
import type * as Sources from "+sources";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class SourceIconsDrizzle implements Sources.Ports.SourceIconsPort {
  constructor(private readonly deps: Dependencies) {}

  async found(sourceId: Sources.VO.SourceIdType, icon: Sources.Ports.SourceIconFile): Promise<void> {
    const bytes = Buffer.from(icon.bytes);
    const contentType = icon.contentType.toString();
    const checkedAt = this.deps.Clock.now().ms;

    await db
      .insert(Schema.sourceIcons)
      .values({ sourceId, bytes, contentType, checkedAt })
      .onConflictDoUpdate({
        target: Schema.sourceIcons.sourceId,
        set: { bytes, contentType, checkedAt },
      });
  }

  async missed(sourceId: Sources.VO.SourceIdType): Promise<void> {
    const checkedAt = this.deps.Clock.now().ms;

    await db
      .insert(Schema.sourceIcons)
      .values({ sourceId, checkedAt })
      .onConflictDoUpdate({ target: Schema.sourceIcons.sourceId, set: { checkedAt } });
  }
}

export function createSourceIcons(deps: Dependencies): Sources.Ports.SourceIconsPort {
  return new SourceIconsDrizzle(deps);
}
