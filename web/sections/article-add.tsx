import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useRef } from "react";
import { Form } from "../../app/services/article-add-form";
import * as ui from "../components";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

const ArticleAddRejections: Record<string, string> = {
  "article.url.is.unique.among.unread": "article.add.error.duplicate",
  "article.host.not.blacklisted": "article.add.error.host_blacklisted",
  "article.not.found": "article.add.error.not_found",
  "article.not.html": "article.add.error.not_html",
  "article.title.not.blacklisted": "article.add.error.title_blacklisted",
};

export function ArticleAdd() {
  const t = bg.useTranslations();
  const router = useRouter();

  const input = useRef<HTMLInputElement>(null);
  const url = bg.useTextField(Form.url.field);

  bg.useShortcuts({
    [ShortcutDefinitions.FocusArticleAdd.trigger]: (event) => {
      event.preventDefault();
      input.current?.focus();
    },
  });

  const mutation = bg.useMutation({
    perform: async () => {
      const response = await fetch("/api/articles/add", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ url: url.value }),
      });
      if (response.ok) return response;

      const { message } = await response.json();
      throw new Error(message);
    },
    onSuccess: async (_, context) => {
      await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
      bg.Fields.clearAll([url]);
      context.form?.reset();
    },
  });

  return (
    <form aria-busy={mutation.isLoading} data-stack="y" onSubmit={mutation.handleSubmit} {...ui.Gap.cluster}>
      <div data-stack="x" {...ui.Gap.cluster} data-md-gap="1">
        <input
          aria-label={t("article.add.url.label")}
          className="c-input"
          data-md-grow="1"
          data-minw="0"
          maxLength={Form.url.pattern.max}
          placeholder={t("article.add.url.placeholder")}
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
          {t("article.add.submit.cta")}
        </button>

        <ui.ClearButton disabled={url.unchanged} onClick={bg.exec([url.clear, mutation.reset])} />
      </div>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t(
            (mutation.error instanceof Error && ArticleAddRejections[mutation.error.message]) ||
              "article.add.error",
          )}
        </output>
      )}
    </form>
  );
}
