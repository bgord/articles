import * as bg from "@bgord/ui";
import { Plus, Rss } from "lucide-react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleSourceAdd(props: ArticleUnreadItem & { mutation: bg.UseMutationReturnType }) {
  const t = bg.useTranslations();
  const { mutation, ...article } = props;
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.AddSource, article.id);

  if (!article.actions.sourceAdd.available) return null;

  return (
    <button
      aria-busy={mutation.isLoading}
      aria-label={t("article.source_add.cta", { host: article.homepage.host })}
      data-br="sm"
      data-color="neutral-600"
      data-cursor="pointer"
      data-gap="0-5"
      data-hover-bg="neutral-900"
      data-hover-color="neutral-100"
      data-px="1"
      data-py="1"
      data-shrink="0"
      data-stack="x"
      disabled={mutation.isLoading}
      onClick={() => mutation.mutate()}
      ref={shortcut.ref}
      title={t("article.source_add.cta", { host: article.homepage.host })}
      type="button"
    >
      <Plus {...bg.Rhythm(10).times(1).style.square} />
      <Rss data-size="xs" />
    </button>
  );
}
