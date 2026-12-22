import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { WeeklySummaryOptions } from "../../modules/preferences/value-objects/weekly-summary-options";
import * as ui from "../components";
import { Mail } from "../icons";
import { profileRoute } from "../router";

const options = [WeeklySummaryOptions.on, WeeklySummaryOptions.off];

export function ProfileWeeklySummary() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { weeklySummary } = profileRoute.useLoaderData();

  const field = bg.useTextField<WeeklySummaryOptions>({
    name: "weekly-summary",
    defaultValue: weeklySummary,
  });

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/preferences/weekly-summary/update", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ weeklySummary: options.find((option) => option !== weeklySummary) }),
      }),
    onSuccess: async () => {
      await router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true });
    },
    onError: field.clear,
  });

  return (
    <ui.Card aria-busy={mutation.isLoading}>
      <ui.CardHeader icon={Mail}>{t("profile.weekly_summary.header")}</ui.CardHeader>

      <ui.CardHint>{t("profile.weekly_summary.hint")}</ui.CardHint>

      <ui.Select
        aria-label={t("profile.weekly_summary.header")}
        {...bg.Autocomplete.off}
        {...field.input.props}
        onChange={(event) => {
          field.handleChange(event);
          void mutation.mutate();
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {t(`profile.weekly_summary.${option}.value`)}
          </option>
        ))}
      </ui.Select>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.weekly_summary.error")}
        </output>
      )}
    </ui.Card>
  );
}
