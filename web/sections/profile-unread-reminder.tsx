import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { UnreadReminderOptions } from "../../modules/preferences/value-objects/unread-reminder-options";
import * as ui from "../components";
import { BellRing } from "../icons";
import { profileRoute } from "../router";

const options = [UnreadReminderOptions.on, UnreadReminderOptions.off];

export function ProfileUnreadReminder() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { unreadReminder } = profileRoute.useLoaderData();

  const field = bg.useTextField<UnreadReminderOptions>({
    name: "unread-reminder",
    defaultValue: unreadReminder,
  });

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/preferences/unread-reminder/update", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ unreadReminder: options.find((option) => option !== unreadReminder) }),
      }),
    onSuccess: async () => {
      await router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true });
    },
    onError: field.clear,
  });

  return (
    <ui.Card aria-busy={mutation.isLoading}>
      <ui.CardHeader icon={BellRing}>{t("profile.unread_reminder.header")}</ui.CardHeader>

      <ui.CardHint>{t("profile.unread_reminder.hint")}</ui.CardHint>

      <ui.Select
        aria-label={t("profile.unread_reminder.header")}
        {...bg.Autocomplete.off}
        {...field.input.props}
        onChange={(event) => {
          field.handleChange(event);
          void mutation.mutate();
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {t(`profile.unread_reminder.${option}.value`)}
          </option>
        ))}
      </ui.Select>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.unread_reminder.error")}
        </output>
      )}
    </ui.Card>
  );
}
