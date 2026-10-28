import * as bg from "@bgord/bun";
import type * as VO from "+sources/value-objects";

type SourceAddAvailabilityFacts = {
  url: string;
  sourceUrls: ReadonlyArray<VO.SourceUrlType>;
  hostsWithoutFeed: ReadonlyArray<string>;
};

export class SourceAddAvailability {
  constructor(private readonly facts: SourceAddAvailabilityFacts) {}

  calculate(): bg.ActionState {
    const host = new URL(this.facts.url).host;
    const fromFollowedHost = this.facts.sourceUrls.some((sourceUrl) => new URL(sourceUrl).host === host);
    const withoutFeed = this.facts.hostsWithoutFeed.includes(host);

    return bg.ActionState.of(!(fromFollowedHost || withoutFeed));
  }
}
