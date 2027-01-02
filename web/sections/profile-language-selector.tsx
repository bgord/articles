import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { useRef } from "react";
import { SupportedLanguages } from "../../modules/supported-languages";
import { api } from "../api";
import * as ui from "../components";
import { useApiCall } from "../hooks/use-api-call";
import { Languages } from "../icons";
import { rootRoute } from "../router";

export function ProfileLanguageSelector() {
  const t = bg.useTranslations();
  const router = useRouter();
  const language = bg.useLanguage();

  const select = useRef<HTMLSelectElement>(null);
  const field = bg.useTextField({ name: "language", defaultValue: language });

  const mutation = useApiCall({
    perform: () =>
      api.post("/preferences/user-language/update", {
        body: { language: select.current?.value ?? language },
      }),
    onSuccess: async () => {
      if (select.current) bg.Cookies.set("language", select.current.value);
      await router.invalidate({ filter: (match) => match.routeId === rootRoute.id, sync: true });
    },
    onError: field.clear,
  });

  return (
    <ui.Card aria-busy={mutation.isLoading}>
      <ui.CardHeader icon={Languages}>{t("profile.change_language.header")}</ui.CardHeader>

      <ui.Select
        aria-label={t("profile.change_language.header")}
        {...bg.Autocomplete.off}
        {...field.input.props}
        disabled={mutation.isLoading}
        onChange={(event) => {
          field.handleChange(event);
          void mutation.mutate();
        }}
        ref={select}
      >
        {SupportedLanguages.map((option) => (
          <option key={option} value={option}>
            {t(`profile.change_language.${option}.value`)}
          </option>
        ))}
      </ui.Select>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.change_language.error")}
        </output>
      )}
    </ui.Card>
  );
}
