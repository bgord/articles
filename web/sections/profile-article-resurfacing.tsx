import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { History } from "lucide-react";
import { ArticleResurfacingOptions } from "../../modules/preferences/value-objects/article-resurfacing-options";
import * as ui from "../components";
import { profileRoute } from "../router";

const options = [ArticleResurfacingOptions.on, ArticleResurfacingOptions.off];

export function ProfileArticleResurfacing() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { articleResurfacing } = profileRoute.useLoaderData();

  const field = bg.useTextField<ArticleResurfacingOptions>({
    name: "article-resurfacing",
    defaultValue: articleResurfacing,
  });

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/preferences/article-resurfacing/update", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ articleResurfacing: options.find((option) => option !== articleResurfacing) }),
      }),
    onSuccess: async () => {
      await router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true });
    },
    onError: field.clear,
  });

  return (
    <ui.Card aria-busy={mutation.isLoading}>
      <ui.CardHeader icon={History}>{t("profile.article_resurfacing.header")}</ui.CardHeader>

      <ui.CardHint>{t("profile.article_resurfacing.hint")}</ui.CardHint>

      <ui.Select
        aria-label={t("profile.article_resurfacing.header")}
        {...bg.Autocomplete.off}
        {...field.input.props}
        onChange={(event) => {
          field.handleChange(event);
          mutation.mutate();
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {t(`profile.article_resurfacing.${option}.value`)}
          </option>
        ))}
      </ui.Select>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.article_resurfacing.error")}
        </output>
      )}
    </ui.Card>
  );
}
