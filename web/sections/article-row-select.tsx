import * as bg from "@bgord/ui";
import { useId } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { ArticleKindEnum } from "../../modules/articles/value-objects/article-kind";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { ArticleRowBody, ArticleRowBodyVariant } from "./article-row-body";
import { ArticleRowItem } from "./article-row-item";

export function ArticleRowSelect(props: ArticleUnreadItem) {
  const t = bg.useTranslations();
  const id = useId();
  const newspaper = useNewspaper();

  const selected = newspaper.articleIds.includes(props.id);
  const locked = props.kind === ArticleKindEnum.video || (newspaper.full && !selected);

  return (
    <ArticleRowItem
      article={props}
      data-bg={selected ? "alpha-subtle" : undefined}
      data-cross="stretch"
      {...ui.Spacing.row}
    >
      <label
        data-cross="stretch"
        data-cursor={locked ? "not-allowed" : "pointer"}
        data-grow="1"
        data-minw="0"
        data-stack="x"
        htmlFor={id}
        {...ui.Gap.cluster}
      >
        <ArticleRowBody
          {...props}
          variant={locked ? ArticleRowBodyVariant.locked : ArticleRowBodyVariant.selectable}
        />

        {props.kind === ArticleKindEnum.article && (
          <input
            aria-label={t("inbox.newspaper.select", { title: props.title ?? props.url.full })}
            checked={selected}
            className="c-checkbox"
            data-self="start"
            data-shrink="0"
            disabled={locked}
            id={id}
            onChange={() => newspaper.toggle(props.id)}
            type="checkbox"
          />
        )}
      </label>
    </ArticleRowItem>
  );
}
