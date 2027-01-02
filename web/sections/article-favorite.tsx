import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import { api } from "../api";
import * as ui from "../components";
import { useApiCall } from "../hooks/use-api-call";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { Star } from "../icons";
import { archiveRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleFavorite(props: ArticleArchiveEntry & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { toggle: failure, rest: article } = bg.extractUseToggle(props);
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.FavoriteArticle, article.id);

  const mutation = useApiCall({
    perform: () =>
      api.post(
        article.favorite ? "/articles/:articleId/favorite/remove" : "/articles/:articleId/favorite/add",
        { params: { articleId: article.id } },
      ),
    onSuccess: async () => {
      failure.disable();
      await router.invalidate({ filter: (match) => match.routeId === archiveRoute.id, sync: true });
    },
    onError: failure.enable,
  });

  return (
    <ui.IconButton
      aria-busy={mutation.isLoading}
      aria-label={t("article.favorite.cta")}
      aria-pressed={article.favorite}
      data-visible={article.favorite ? undefined : "row-hover"}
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
