import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Star } from "lucide-react";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import * as ui from "../components";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { archiveRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleFavorite(props: ArticleArchiveEntry & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { toggle: failure, rest: article } = bg.extractUseToggle(props);
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.FavoriteArticle, article.id);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${article.id}/favorite/${article.favorite ? "remove" : "add"}`, {
        method: "POST",
        credentials: "include",
      }),
    onSuccess: async () => {
      failure.disable();
      await router.invalidate({ filter: (match) => match.routeId === archiveRoute.id, sync: true });
    },
    onError: failure.enable,
  });

  if (!(article.actions.favoriteAdd.available || article.actions.favoriteRemove.available)) return null;

  return (
    <ui.IconButton
      aria-busy={mutation.isLoading}
      aria-label={t("article.favorite.cta")}
      aria-pressed={article.favorite}
      disabled={mutation.isLoading}
      onClick={() => mutation.mutate()}
      ref={shortcut.ref}
      title={t("article.favorite.cta")}
      tone={article.favorite ? "brand" : "neutral"}
    >
      <Star data-size="sm" fill={article.favorite ? "currentColor" : "none"} />
    </ui.IconButton>
  );
}
