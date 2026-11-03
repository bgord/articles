import * as bg from "@bgord/ui";
import type { ArticleDescriptionType } from "../../modules/articles/value-objects/article-description";

export function ArticleDescription(props: { description: ArticleDescriptionType }) {
  const expanded = bg.useToggle({ name: "article-description" });

  return (
    <button
      aria-expanded={expanded.on}
      data-color="neutral-500"
      data-cursor="pointer"
      data-fs="sm"
      data-lines="3"
      onClick={expanded.toggle}
      type="button"
      {...(expanded.off && { "data-transform": "line-clamp" })}
    >
      {props.description}
    </button>
  );
}
