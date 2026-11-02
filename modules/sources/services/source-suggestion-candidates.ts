import * as tools from "@bgord/tools";
import * as v from "valibot";
import type * as Articles from "+articles";
import * as VO from "+sources/value-objects";

export type SourceSuggestionCandidate = {
  host: VO.SourceHostType;
  indirect: tools.IntegerNonNegativeType;
  read: tools.IntegerNonNegativeType;
  considered: tools.IntegerNonNegativeType;
  feedUrl: VO.SourceUrlType | null;
};

export class SourceSuggestionCandidates {
  static from(
    counts: ReadonlyArray<Articles.OHQ.ArticleHostCounts>,
    sourceHosts: ReadonlyMap<VO.SourceIdType, VO.SourceHostType>,
    feeds: ReadonlyMap<VO.SourceHostType, VO.SourceUrlType>,
  ): Array<SourceSuggestionCandidate> {
    const translated = counts.map((row) => ({
      ...row,
      sourceId: row.sourceId === null ? null : v.parse(VO.SourceId, row.sourceId),
      host: v.parse(VO.SourceHost, row.host),
    }));

    const byHost = Map.groupBy(
      translated.filter((row) => row.sourceId === null || sourceHosts.get(row.sourceId) !== row.host),
      (row) => row.host,
    );

    return [...byHost].map(([host, rows]) => {
      const total = rows.reduce((sum, row) => sum + row.total, 0);
      const unread = rows.reduce((sum, row) => sum + row.unread, 0);

      return {
        host,
        indirect: tools.Int.nonNegative(total),
        read: tools.Int.nonNegative(rows.reduce((sum, row) => sum + row.read, 0)),
        considered: tools.Int.nonNegative(total - unread),
        feedUrl: feeds.get(host) ?? null,
      };
    });
  }
}
