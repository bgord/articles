import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";
import { sourcesRoute } from "../router";
import { SourceFormat } from "../services/source-format";

export function SourceRemove(props: { source: SourceListItem }) {
  const t = bg.useTranslations();
  const router = useRouter();

  const sourceRemove = bg.useToggle({ name: `source-remove-${props.source.id}` });

  const host = SourceFormat.host(props.source.url);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/sources/${props.source.id}/remove`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.source.revision),
      }),
    onSuccess: async () => {
      sourceRemove.disable();
      await router.invalidate({ filter: (match) => match.routeId === sourcesRoute.id, sync: true });
    },
  });

  return (
    <>
      <ui.IconButton
        aria-label={t("source.remove.title", { host })}
        data-shrink="0"
        onClick={sourceRemove.enable}
        title={t("source.remove.title", { host })}
        tone="danger"
        {...sourceRemove.props.controller}
      >
        <Trash2 {...bg.Rhythm(14).times(1).style.square} />
      </ui.IconButton>

      <ui.Dialog {...sourceRemove}>
        <ui.DialogHeader>{t("source.remove.header")}</ui.DialogHeader>

        <ui.DialogBody>
          <ui.DialogInfo>{t("source.remove.info", { host })}</ui.DialogInfo>
          <ui.DialogStatus variant="irreversible" />
        </ui.DialogBody>

        <form
          aria-busy={mutation.isLoading}
          data-stack="y"
          onSubmit={mutation.handleSubmit}
          {...ui.Gap.stack}
        >
          {mutation.isError && <ui.DialogError>{t("source.remove.error")}</ui.DialogError>}

          <ui.DialogFooter disabled={mutation.isLoading} onCancel={sourceRemove.disable}>
            <button
              className="c-button"
              data-variant="destructive"
              disabled={mutation.isLoading}
              type="submit"
            >
              {t("source.remove.cta")}
            </button>
          </ui.DialogFooter>
        </form>
      </ui.Dialog>
    </>
  );
}
