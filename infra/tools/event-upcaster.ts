import * as bg from "@bgord/bun";
import * as Articles from "+articles";
import * as Newspapers from "+newspapers";
import { YoutubeVideoUrl } from "+infra/adapters/articles/youtube-video-url";

export const EventUpcaster = new bg.EventUpcasterChainAdapter({
  [Articles.Events.ARTICLE_ADDED_EVENT]: [
    new bg.EventUpcasterStep({
      fromVersion: 1,
      toVersion: 2,
      upcast: (payload) => ({
        ...payload,
        kind: YoutubeVideoUrl.matches(Articles.VO.ArticleUrl.fromValue(payload["url"]))
          ? Articles.VO.ArticleKindEnum.video
          : Articles.VO.ArticleKindEnum.article,
      }),
    }),
  ],
  [Newspapers.Events.NEWSPAPER_FAILED_EVENT]: [
    new bg.EventUpcasterStep({
      fromVersion: 1,
      toVersion: 2,
      upcast: (payload) => ({ ...payload, reason: Newspapers.VO.NewspaperFailureReasonOptions.unspecified }),
    }),
  ],
});
