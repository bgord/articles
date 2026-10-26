import * as bg from "@bgord/bun";
import type * as Queries from "+articles/queries";
import type * as VO from "+articles/value-objects";
import type * as SourcesVO from "+sources/value-objects";

type ArticleListUnreadActionsFacts = {
  url: VO.ArticleUrlValueType;
  sourceUrls: ReadonlyArray<SourcesVO.SourceUrlType>;
  hostsWithoutFeed: ReadonlyArray<string>;
};

export class ArticleListUnreadActions {
  constructor(private readonly facts: ArticleListUnreadActionsFacts) {}

  calculate(): Queries.ArticleUnreadListItem["actions"] {
    const host = new URL(this.facts.url).host;
    const fromFollowedHost = this.facts.sourceUrls.some((sourceUrl) => new URL(sourceUrl).host === host);
    const withoutFeed = this.facts.hostsWithoutFeed.includes(host);

    return { sourceAdd: bg.ActionState.of(!(fromFollowedHost || withoutFeed)) };
  }
}
