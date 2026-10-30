import * as bg from "@bgord/ui";
import { Plus } from "lucide-react";
import { useRef } from "react";
import type { SourceAddResponse } from "../../app/http/sources/source-add";
import { Form } from "../../app/services/source-add-form";
import * as ui from "../components";
import { sourcesRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

const SourceAddRejections: Record<string, string> = {
  "source.url.is.unique": "source.add.error.duplicate",
  "source.url.unresolvable": "source.add.error.unresolvable",
};

export function SourceAdd() {
  const t = bg.useTranslations();
  const navigate = sourcesRoute.useNavigate();

  const input = useRef<HTMLInputElement>(null);
  const url = bg.useTextField(Form.url.field);

  bg.useShortcuts({
    [ShortcutDefinitions.FocusSourceAdd.trigger]: (event) => {
      event.preventDefault();
      input.current?.focus();
    },
  });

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

  return (
    <form aria-busy={mutation.isLoading} data-stack="y" onSubmit={mutation.handleSubmit} {...ui.Gap.cluster}>
      <div data-stack="x" {...ui.Gap.cluster} data-md-gap="1">
        <input
          aria-label={t("source.add.url.label")}
          className="c-input"
          data-md-grow="1"
          data-minw="0"
          maxLength={Form.url.pattern.max}
          placeholder={t("source.add.url.placeholder")}
          ref={input}
          required
          type="url"
          {...ui.FieldWidth}
          {...bg.Autocomplete.off}
          {...url.input.props}
        />

        <button
          className="c-button"
          data-variant="primary"
          disabled={url.empty || mutation.isLoading}
          type="submit"
        >
          <Plus data-size="sm" />
          {t("source.add.submit.cta")}
        </button>

        <ui.ClearButton disabled={url.unchanged} onClick={bg.exec([url.clear, mutation.reset])} />
      </div>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t(
            (mutation.error instanceof Error && SourceAddRejections[mutation.error.message]) ||
              "source.add.error",
          )}
        </output>
      )}
    </form>
  );
}
