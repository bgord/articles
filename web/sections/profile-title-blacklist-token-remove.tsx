import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { ArticleTitleBlacklistItem } from "../../modules/articles/queries/list-article-title-blacklist";
import { profileRoute } from "../router";

export function ProfileTitleBlacklistTokenRemove(props: ArticleTitleBlacklistItem & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { toggle: failure, rest: item } = bg.extractUseToggle(props);

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/articles/title-blacklist/remove", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ token: item.token }),
      }),
    onSuccess: bg.exec([
      failure.disable,
      () => router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true }),
    ]),
    onError: failure.enable,
  });

  return (
    <button
      aria-label={t("profile.title_blacklist.remove.cta", { token: item.token })}
      data-color="neutral-400"
      data-cursor="pointer"
      data-hover-color="danger-400"
      data-stack="x"
      disabled={mutation.isLoading || mutation.isDone}
      onClick={() => mutation.mutate()}
      title={t("profile.title_blacklist.remove.cta", { token: item.token })}
      type="button"
    >
      <X data-size="xs" />
    </button>
  );
}
