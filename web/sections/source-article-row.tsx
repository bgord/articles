import * as bg from "@bgord/ui";
import type { SourceGetEntry } from "../../app/http/sources/source-get";
import * as ui from "../components";
import { ArticleComments } from "./article-comments";
import { ArticleMarkerStack } from "./article-marker-stack";
import { ArticleReadingTime } from "./article-reading-time";
import { ArticleRowContent } from "./article-row-content";
import { ArticleRowItem } from "./article-row-item";
import { ArticleStatusBadge } from "./article-status-badge";
import { ArticleTitle, ArticleTitleVariant } from "./article-title";

export function SourceArticleRow(props: SourceGetEntry) {
  return (
    <ArticleRowItem article={props} data-cross="center" {...ui.Spacing.rowCompact}>
      <ArticleRowContent>
        <ArticleMarkerStack cues={props.cues} />

        <ArticleTitle {...props} variant={ArticleTitleVariant.compact} />

        <div
          data-color="neutral-600"
          data-cross="center"
          data-fs="xs"
          data-mt="1"
          data-stack="x"
          data-wrap="wrap"
          {...ui.Gap.block}
        >
          <ArticleStatusBadge {...props} />
          <ArticleReadingTime {...props} />
          <ArticleComments {...props} />
          <bg.DateTime
            data-shrink="0"
            data-transform="font-variant-numeric"
            format="ago"
            value={props.createdAt}
          />
        </div>
      </ArticleRowContent>
    </ArticleRowItem>
  );
}
