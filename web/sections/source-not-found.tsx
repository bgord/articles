import * as bg from "@bgord/ui";
import { SearchX } from "lucide-react";
import * as ui from "../components";

export function SourceNotFound() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <div data-stack="y" {...ui.Gap.related}>
        <div data-cross="center" data-stack="x" {...ui.Gap.inline}>
          <ui.ButtonBack to="/sources" />

          <h1>{t("source.not_found")}</h1>
        </div>

        <ui.EmptyState>
          <ui.EmptyStateIcon icon={SearchX} />

          <ui.EmptyStateMessage>{t("source.not_found.hint")}</ui.EmptyStateMessage>

          <ui.EmptyStateLink to="/sources">{t("source.not_found.cta")}</ui.EmptyStateLink>
        </ui.EmptyState>
      </div>
    </ui.Main>
  );
}
