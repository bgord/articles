import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { ArticleHostBlacklistItem } from "../../modules/articles/queries/list-article-host-blacklist";
import { profileRoute } from "../router";

export function ProfileHostBlacklistHostRemove(props: ArticleHostBlacklistItem & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { toggle: failure, rest: item } = bg.extractUseToggle(props);

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/articles/host-blacklist/remove", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ host: item.host }),
      }),
    onSuccess: bg.exec([
      failure.disable,
      () => router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true }),
    ]),
    onError: failure.enable,
  });

  return (
    <button
      aria-label={t("profile.host_blacklist.remove.cta", { host: item.host })}
      data-color="neutral-400"
      data-cursor="pointer"
      data-hover-color="danger-400"
      data-stack="x"
      disabled={mutation.isLoading || mutation.isDone}
      onClick={() => mutation.mutate()}
      title={t("profile.host_blacklist.remove.cta", { host: item.host })}
      type="button"
    >
      <X data-size="xs" />
    </button>
  );
}
