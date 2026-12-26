import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Articles from "+articles";
import type * as Queries from "+sources/queries";
import * as VO from "+sources/value-objects";

export class SourceAddAvailability {
  constructor(private readonly facts: Queries.SourceAddFacts) {}

  for(articleHost: Articles.VO.ArticleHostType): bg.ActionState {
    const host = v.parse(VO.SourceHost, articleHost);

    const fromFollowedHost = this.facts.sourceUrls.some(
      (sourceUrl) => VO.SourceUrl.fromValue(sourceUrl).host() === host,
    );
    const withoutFeed = this.facts.hostsWithoutFeed.includes(host);

    return bg.ActionState.of(!(fromFollowedHost || withoutFeed));
  }
}
