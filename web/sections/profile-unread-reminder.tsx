import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import { UnreadReminderOptions } from "../../modules/preferences/value-objects/unread-reminder-options";
import * as ui from "../components";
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
    <section
      aria-busy={mutation.isLoading}
      className="c-card"
      data-variant="flat"
      {...ui.Spacing.surface}
      {...ui.Gap.related}
    >
      <div data-stack="x" {...ui.Gap.cluster}>
        <BellRing data-color="neutral-400" data-size="sm" />
        <h2>{t("profile.unread_reminder.header")}</h2>
      </div>

      <div data-color="neutral-500">{t("profile.unread_reminder.hint")}</div>

      <ui.Select
        aria-label={t("profile.unread_reminder.header")}
        {...bg.Autocomplete.off}
        {...field.input.props}
        onChange={(event) => {
          field.handleChange(event);
          mutation.mutate();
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
    </section>
  );
}
