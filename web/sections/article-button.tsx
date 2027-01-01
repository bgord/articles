import { ArticleOpenLink } from "./article-open-link";

export function ArticleButton(props: React.ComponentProps<typeof ArticleOpenLink>) {
  return (
    <ArticleOpenLink
      className="c-button"
      data-bc="alpha-soft"
      data-density="compact"
      data-variant="ghost"
      {...props}
    />
  );
}
