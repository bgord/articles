import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { ArticleTitleBlacklistItem } from "../../modules/articles/queries/list-article-title-blacklist";
import { api } from "../api/client";
import { useApiMutation } from "../hooks/use-api-mutation";
import { X } from "../icons";
import { profileRoute } from "../router";

export function ProfileTitleBlacklistTokenRemove(props: ArticleTitleBlacklistItem & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();
  const { toggle: failure, rest: item } = bg.extractUseToggle(props);

  const mutation = useApiMutation({
    perform: () => api.articles["title-blacklist"].remove.$post({ json: { token: item.token } }),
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
