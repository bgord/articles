import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import { api } from "../api/client";
import * as ui from "../components";
import { useApiMutation } from "../hooks/use-api-mutation";
import { Trash2 } from "../icons";
import { sourcesRoute } from "../router";

type SourceRemoveProps = SourceListItem & { onRemoved?: () => Promise<void> };

export function SourceRemove(props: SourceRemoveProps) {
  const t = bg.useTranslations();

  const sourceRemove = bg.useToggle({ name: `source-remove-${props.id}` });

  return (
    <>
      <ui.IconButton
        aria-label={t("source.remove.title", { host: props.url.host })}
        data-self="baseline"
        data-shrink="0"
        onClick={sourceRemove.enable}
        title={t("source.remove.title", { host: props.url.host })}
        tone="danger"
        {...sourceRemove.props.controller}
      >
        <Trash2 {...bg.Rhythm(14).times(1).style.square} />
      </ui.IconButton>

      <SourceRemoveDialog {...props} {...sourceRemove} />
    </>
  );
}

export function SourceRemoveMenuItem(props: SourceRemoveProps) {
  const t = bg.useTranslations();

  const sourceRemove = bg.useToggle({ name: `source-remove-${props.id}` });

  return (
    <>
      <bg.MenuItem aria-haspopup="dialog" onClick={sourceRemove.enable} tone="danger">
        <Trash2 data-size="sm" />
        {t("source.remove.cta")}
      </bg.MenuItem>

      <SourceRemoveDialog {...props} {...sourceRemove} />
    </>
  );
}

function SourceRemoveDialog(props: SourceRemoveProps & bg.UseToggleReturnType) {
  const t = bg.useTranslations();
  const router = useRouter();

  const { toggle: sourceRemove, rest: source } = bg.extractUseToggle(props);

  const mutation = useApiMutation({
    perform: () =>
      api.sources[":sourceId"].remove.$patch({
        param: { sourceId: source.id },
        header: bg.WeakETag.fromRevision(source.revision),
      }),
    onSuccess: async () => {
      sourceRemove.disable();
      await source.onRemoved?.();
      await router.invalidate({ filter: (match) => match.routeId === sourcesRoute.id, sync: true });
    },
  });

  return (
    <ui.Dialog {...sourceRemove}>
      <ui.DialogHeader>{t("source.remove.header")}</ui.DialogHeader>

      <ui.DialogBody>
        <ui.DialogInfo>{t("source.remove.info", { host: source.url.host })}</ui.DialogInfo>
        <ui.DialogStatus />
      </ui.DialogBody>

      <form aria-busy={mutation.isLoading} data-stack="y" onSubmit={mutation.handleSubmit} {...ui.Gap.stack}>
        {mutation.isError && <ui.DialogError>{t("source.remove.error")}</ui.DialogError>}

        <ui.DialogFooter disabled={mutation.isLoading} onCancel={sourceRemove.disable}>
          <button className="c-button" data-variant="destructive" disabled={mutation.isLoading} type="submit">
            {t("source.remove.cta")}
          </button>
        </ui.DialogFooter>
      </form>
    </ui.Dialog>
  );
}
