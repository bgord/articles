import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Articles from "+articles";
import * as VO from "+sources/value-objects";
import { SourceUrlParts } from "./source-url-parts";

type SourceAddAvailabilityFacts = {
  host: Articles.VO.ArticleHostType;
  sourceUrls: ReadonlyArray<VO.SourceUrlType>;
  hostsWithoutFeed: ReadonlyArray<VO.SourceHostType>;
};

export class SourceAddAvailability {
  constructor(private readonly facts: SourceAddAvailabilityFacts) {}

  calculate(): bg.ActionState {
    const host = v.parse(VO.SourceHost, this.facts.host);

    const fromFollowedHost = this.facts.sourceUrls.some(
      (sourceUrl) => SourceUrlParts.from(sourceUrl).host === host,
    );
    const withoutFeed = this.facts.hostsWithoutFeed.includes(host);

    return bg.ActionState.of(!(fromFollowedHost || withoutFeed));
  }
}
