import * as bg from "@bgord/bun";
import type * as Articles from "+articles";
import type * as VO from "+sources/value-objects";
import { SourceUrlParts } from "./source-url-parts";

type SourceAddAvailabilityFacts = {
  host: Articles.VO.ArticleHostType;
  sourceUrls: ReadonlyArray<VO.SourceUrlType>;
  hostsWithoutFeed: ReadonlyArray<string>;
};

export class SourceAddAvailability {
  constructor(private readonly facts: SourceAddAvailabilityFacts) {}

  calculate(): bg.ActionState {
    const fromFollowedHost = this.facts.sourceUrls.some(
      (sourceUrl) => SourceUrlParts.from(sourceUrl).host === this.facts.host,
    );
    const withoutFeed = this.facts.hostsWithoutFeed.includes(this.facts.host);

    return bg.ActionState.of(!(fromFollowedHost || withoutFeed));
  }
}
