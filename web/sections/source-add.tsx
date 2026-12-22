import * as bg from "@bgord/ui";
import { useEffect, useRef } from "react";
import type { SourceAddResponse } from "../../app/http/sources/source-add";
import { Form } from "../../app/services/source-add-form";
import * as ui from "../components";
import { Plus } from "../icons";
import { sourcesRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

const SourceAddRejections: Record<string, bg.TranslationsKeyType> = {
  "source.url.is.unique": "source.add.error.duplicate",
  "source.url.unresolvable": "source.add.error.unresolvable",
};

export function SourceAdd() {
  const t = bg.useTranslations();
  const navigate = sourcesRoute.useNavigate();

  const sourceAdd = bg.useToggle({ name: "source-add" });

  const url = bg.useTextField(Form.url.field);
  const input = useRef<HTMLInputElement>(null);

  const mutation = bg.useMutation({
    perform: async () => {
      const response = await fetch("/api/sources/add", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ url: url.value }),
      });
      if (response.ok) return response;

      const { message } = await response.json();
      throw new Error(message);
    },
    onSuccess: async (response) => {
      const { id }: SourceAddResponse = await response.json();
      await navigate({ to: "/sources/$sourceId", params: { sourceId: id } });
    },
  });

  const open = bg.exec([url.clear, mutation.reset, sourceAdd.enable]);

  useEffect(() => {
    if (sourceAdd.on) input.current?.focus();
  }, [sourceAdd.on]);

  bg.useShortcuts({
    [ShortcutDefinitions.FocusSourceAdd.trigger]: (event) => {
      event.preventDefault();
      open();
    },
  });

  return (
    <>
      <button
        className="c-button"
        data-shrink="0"
        data-variant="ghost"
        onClick={open}
        type="button"
        {...sourceAdd.props.controller}
      >
        <Plus data-size="sm" />
        {t("source.add.cta")}
      </button>

      <ui.Dialog {...sourceAdd}>
        <ui.DialogHeader>{t("source.add.header")}</ui.DialogHeader>

        <ui.DialogBody>
          <ui.DialogInfo>{t("source.add.info")}</ui.DialogInfo>
        </ui.DialogBody>

        <form
          aria-busy={mutation.isLoading}
          data-stack="y"
          onSubmit={mutation.handleSubmit}
          {...ui.Gap.stack}
        >
          <div data-stack="y" {...ui.Gap.field}>
            <label {...url.label.props}>{t("source.add.url.label")}</label>
            <input
              className="c-input"
              maxLength={Form.url.pattern.max}
              placeholder={t("source.add.url.placeholder")}
              ref={input}
              required
              type="url"
              {...bg.Autocomplete.off}
              {...url.input.props}
            />
          </div>

          {mutation.isError && (
            <ui.DialogError>
              {t(
                (mutation.error instanceof Error && SourceAddRejections[mutation.error.message]) ||
                  "source.add.error",
              )}
            </ui.DialogError>
          )}

          <ui.DialogFooter disabled={mutation.isLoading} onCancel={sourceAdd.disable}>
            <button
              className="c-button"
              data-variant="primary"
              disabled={url.empty || mutation.isLoading}
              type="submit"
            >
              <Plus data-size="sm" />
              {t("source.add.submit.cta")}
            </button>
          </ui.DialogFooter>
        </form>
      </ui.Dialog>
    </>
  );
}
