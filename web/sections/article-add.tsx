import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { useRef } from "react";
import { Form } from "../../app/services/article-add-form";
import * as ui from "../components";
import { CornerDownLeft, Plus } from "../icons";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

const ArticleAddRejections: Record<string, bg.TranslationsKeyType> = {
  "article.url.is.unique.among.unread": "article.add.error.duplicate",
  "article.host.not.blacklisted": "article.add.error.host_blacklisted",
  "article.not.found": "article.add.error.not_found",
  "article.not.html": "article.add.error.not_html",
  "article.title.not.blacklisted": "article.add.error.title_blacklisted",
};

const action = { "data-br": "sm", "data-px": "0", ...bg.Rhythm(28).times(1).style.square } as const;

export function ArticleAdd() {
  const t = bg.useTranslations();
  const router = useRouter();

  const input = useRef<HTMLInputElement>(null);
  const url = bg.useTextField(Form.url.field);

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
      url.clear();
      context.form?.reset();
      input.current?.blur();
      await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
    },
  });

  const clear = bg.exec([url.clear, mutation.reset]);

  bg.useShortcuts({
    [ShortcutDefinitions.FocusArticleAdd.trigger]: (event) => {
      event.preventDefault();
      input.current?.focus();
    },
    // The browser pastes into the field focused here, replacing the selected url
    [ShortcutDefinitions.PasteArticle.trigger]: () => {
      if (mutation.isLoading) return;

      mutation.reset();
      input.current?.focus();
      input.current?.select();
    },
  });

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <form
      aria-busy={mutation.isLoading}
      data-stack="y"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.nativeEvent.isComposing) return;

        clear();
        input.current?.blur();
      }}
      onSubmit={mutation.handleSubmit}
      {...ui.Gap.cluster}
    >
      <div data-cross="center" data-position="relative" data-stack="x">
        <Plus data-color="neutral-500" data-left="2-5" data-position="absolute" data-size="sm" />

        <input
          aria-label={t("article.add.url.label")}
          className="c-input"
          data-pl="8"
          data-pr={url.empty ? undefined : "16"}
          data-transform="truncate"
          data-width="100%"
          maxLength={Form.url.pattern.max}
          placeholder={t("article.add.url.placeholder")}
          ref={input}
          required
          type="url"
          {...bg.Autocomplete.off}
          {...url.input.props}
        />

        {!url.empty && (
          <div data-position="absolute" data-right="1" data-stack="x" {...ui.Gap.inline}>
            <ui.ClearButton onClick={clear} {...action} />

            <button
              aria-label={t("article.add.submit.cta")}
              className="c-button"
              data-variant="secondary"
              disabled={mutation.isLoading}
              title={t("article.add.submit.cta")}
              type="submit"
              {...action}
            >
              <CornerDownLeft data-size="sm" />
            </button>
          </div>
        )}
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
