import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { Form } from "../../app/services/article-add-form";
import * as ui from "../components";
import { inboxRoute } from "../router";

export function ArticleAdd() {
  const t = bg.useTranslations();
  const router = useRouter();

  const url = bg.useTextField(Form.url.field);

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/articles/add", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ url: url.value }),
      }),
    onSuccess: async (_, context) => {
      await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
      bg.Fields.clearAll([url]);
      context.form?.reset();
    },
  });

  return (
    <form aria-busy={mutation.isLoading} data-stack="y" onSubmit={mutation.handleSubmit} {...ui.Gap.cluster}>
      <div data-stack="x" {...ui.Gap.cluster}>
        <input
          aria-label={t("article.add.url.label")}
          className="c-input"
          data-md-grow="1"
          data-minw="0"
          maxLength={Form.url.pattern.max}
          placeholder={t("article.add.url.placeholder")}
          required
          size={48}
          type="url"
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

        <ui.IconButton
          aria-label={t("app.clear")}
          data-disp={url.unchanged ? "none" : undefined}
          data-md-disp={url.unchanged ? "flex" : undefined}
          disabled={url.unchanged}
          onClick={bg.exec([url.clear, mutation.reset])}
          title={t("app.clear")}
        >
          <X data-size="sm" />
        </ui.IconButton>
      </div>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("article.add.error")}
        </output>
      )}
    </form>
  );
}
