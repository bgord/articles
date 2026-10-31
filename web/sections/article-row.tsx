import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import * as ui from "../components";
import { ArticleDismiss } from "./article-dismiss";
import { ArticleRead } from "./article-read";
import { ArticleRowBody, ArticleRowBodyVariant } from "./article-row-body";
import { ArticleRowItem } from "./article-row-item";

export function ArticleRow(props: ArticleUnreadItem) {
  return (
    <ArticleRowItem article={props} data-cross="stretch" {...ui.Spacing.row}>
      <ArticleRowBody
        {...props}
        controls={
          <div data-md-stack="y" data-self="start" data-shrink="0" data-stack="x">
            <ArticleRead {...props} />
            <ArticleDismiss {...props} />
          </div>
        }
        variant={ArticleRowBodyVariant.interactive}
      />
    </ArticleRowItem>
  );
}
