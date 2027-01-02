import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import { api } from "../api/client";
import * as ui from "../components";
import { useApiMutation } from "../hooks/use-api-mutation";
import { useArticleShortcut } from "../hooks/use-article-cursor";
import { ArchiveRestore } from "../icons";
import { archiveRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

export function ArticleRestore(props: ArticleArchiveEntry & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { toggle: failure, rest: article } = bg.extractUseToggle(props);
  const shortcut = useArticleShortcut<HTMLButtonElement>(ShortcutDefinitions.RestoreArticle, article.id);

  const mutation = useApiMutation({
    perform: () =>
      api.articles[":articleId"].restore.$patch({
        param: { articleId: article.id },
        header: bg.WeakETag.fromRevision(article.revision),
      }),
    onSuccess: async () => {
      failure.disable();
      await router.invalidate({ filter: (match) => match.routeId === archiveRoute.id, sync: true });
    },
    onError: async () => {
      failure.enable();
      await router.invalidate({ filter: (match) => match.routeId === archiveRoute.id, sync: true });
    },
  });

  if (!article.actions.restore.available) return null;

  return (
    <ui.IconButton
      aria-busy={mutation.isLoading}
      aria-label={t("article.restore.cta")}
      data-visible="row-hover"
      disabled={mutation.isLoading}
      onClick={() => mutation.mutate()}
      ref={shortcut.ref}
      title={t("article.restore.cta")}
    >
      <ArchiveRestore data-size="sm" />
    </ui.IconButton>
  );
}
