import { ArticleOpenLink } from "./article-open-link";

export function ArticleButton(props: React.ComponentProps<typeof ArticleOpenLink>) {
  return (
    <ArticleOpenLink
      className="c-button"
      data-bc="alpha-soft"
      data-color="neutral-400"
      data-density="compact"
      data-hover-color="neutral-100"
      data-variant="ghost"
      {...props}
    />
  );
}
