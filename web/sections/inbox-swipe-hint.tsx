import * as bg from "@bgord/ui";
import * as ui from "../components";
import { ArrowLeftRight, X } from "../icons";

export function InboxSwipeHint() {
  const t = bg.useTranslations();
  const hydrated = bg.useHydrated();
  const hint = bg.usePersistedToggle({ name: "inbox-swipe-hint", defaultValue: true });

  if (!(hydrated && hint.on)) return null;

  return (
    <div
      data-bg="neutral-900"
      data-br="md"
      data-color="neutral-500"
      data-cross="center"
      data-fs="xs"
      data-pl="3"
      data-stack="x"
      data-visible="touch"
      {...ui.Gap.cluster}
    >
      <ArrowLeftRight data-shrink="0" data-size="xs" />

      <span data-grow="1">{t("inbox.swipe_hint")}</span>

      <ui.IconButton
        aria-label={t("inbox.swipe_hint.dismiss")}
        onClick={hint.disable}
        title={t("inbox.swipe_hint.dismiss")}
      >
        <X data-size="sm" />
      </ui.IconButton>
    </div>
  );
}
