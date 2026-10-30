import * as bg from "@bgord/ui";
import { Download } from "lucide-react";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { inboxRoute } from "../router";

export function NewspaperDownload() {
  const t = bg.useTranslations();
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  const mutation = bg.useMutation({
    perform: () =>
      fetch(
        `/api/newspapers/file?${new URLSearchParams(newspaper.articleIds.map((id) => ["articleIds", id]))}`,
        { credentials: "include" },
      ),
    onSuccess: async (response) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = response.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] ?? "";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href));
    },
  });

  return (
    <div data-cross="end" data-stack="y" {...ui.Gap.inline}>
      <button
        aria-busy={mutation.isLoading}
        aria-label={t("inbox.newspaper.download.cta")}
        className="c-button"
        data-variant={articles.actions.newspaperSend.available ? "secondary" : "primary"}
        disabled={newspaper.articleIds.length === 0 || mutation.isLoading}
        onClick={() => mutation.mutate()}
        type="button"
      >
        <Download data-size="sm" />
        <span data-md-disp="none">{t("inbox.newspaper.download.cta")}</span>
      </button>

      {mutation.isError && (
        <output aria-live="assertive" data-fs="xs" data-tone="danger">
          {t("inbox.newspaper.download.error")}
        </output>
      )}
    </div>
  );
}
