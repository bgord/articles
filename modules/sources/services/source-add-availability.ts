import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Articles from "+articles";
import * as VO from "+sources/value-objects";

type SourceAddAvailabilityFacts = {
  host: Articles.VO.ArticleHostType;
  sourceUrls: ReadonlyArray<VO.SourceUrlValueType>;
  hostsWithoutFeed: ReadonlyArray<VO.SourceHostType>;
};

export class SourceAddAvailability {
  constructor(private readonly facts: SourceAddAvailabilityFacts) {}

  calculate(): bg.ActionState {
    const host = v.parse(VO.SourceHost, this.facts.host);

    const fromFollowedHost = this.facts.sourceUrls.some(
      (sourceUrl) => VO.SourceUrl.fromValue(sourceUrl).host() === host,
    );
    const withoutFeed = this.facts.hostsWithoutFeed.includes(host);

    return bg.ActionState.of(!(fromFollowedHost || withoutFeed));
  }
}
