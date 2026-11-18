import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import * as ui from "./components";
import { RefreshCw, TriangleAlert } from "./icons";

export function RouteError() {
  const t = bg.useTranslations();
  const router = useRouter();

  return (
    <ui.Main>
      <div data-stack="y" {...ui.Gap.related}>
        <h1>{t("page.error")}</h1>

        <ui.EmptyState>
          <ui.EmptyStateIcon icon={TriangleAlert} />

          <ui.EmptyStateMessage>{t("page.error.hint")}</ui.EmptyStateMessage>

          <button
            className="c-button"
            data-mt="4"
            data-variant="secondary"
            onClick={() => router.invalidate({ filter: (match) => match.status === "error" })}
            type="button"
          >
            <RefreshCw data-size="sm" />
            {t("page.error.cta")}
          </button>
        </ui.EmptyState>
      </div>
    </ui.Main>
  );
}
