import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { ArchiveRestore } from "lucide-react";
import type { ArticleArchiveEntry } from "../../app/http/articles/article-list-archive";
import * as ui from "../components";
import { archiveRoute } from "../router";

export function ArticleRestore(props: ArticleArchiveEntry & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { toggle: failure, rest: article } = bg.extractUseToggle(props);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${article.id}/restore`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(article.revision),
      }),
    onSuccess: async () => {
      failure.disable();
      await router.invalidate({ filter: (match) => match.routeId === archiveRoute.id, sync: true });
    },
    onError: failure.enable,
  });

  return (
    <ui.IconButton
      aria-busy={mutation.isLoading}
      aria-label={t("article.restore.cta")}
      disabled={mutation.isLoading}
      onClick={() => mutation.mutate()}
      title={t("article.restore.cta")}
    >
      <ArchiveRestore data-size="sm" />
    </ui.IconButton>
  );
}
