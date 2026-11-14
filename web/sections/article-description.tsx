import type * as bg from "@bgord/ui";
import type { ArticleDescriptionType } from "../../modules/articles/value-objects/article-description";

export function ArticleDescription(props: { description: ArticleDescriptionType } & bg.UseToggleReturnType) {
  return (
    <button
      aria-expanded={props.on}
      data-color="neutral-500"
      data-cursor="pointer"
      data-fs="sm"
      onClick={props.toggle}
      type="button"
    >
      <span data-lines="3" {...(props.off && { "data-transform": "line-clamp" })}>
        {props.description}
      </span>
    </button>
  );
}
