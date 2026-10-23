import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Newspaper } from "lucide-react";
import { Form } from "../../app/services/newspaper-delivery-email-form";
import * as ui from "../components";
import { profileRoute } from "../router";

export function ProfileNewspaperDeliveryEmail() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { newspaperDeliveryEmail } = profileRoute.useLoaderData();

  const field = bg.useTextField({ ...Form.email.field, defaultValue: newspaperDeliveryEmail ?? "" });

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/preferences/newspaper-delivery-email/update", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ newspaperDeliveryEmail: field.value }),
      }),
    onSuccess: async () => {
      await router.invalidate({ filter: (match) => match.routeId === profileRoute.id, sync: true });
    },
  });

  return (
    <section className="c-card" data-variant="flat" {...ui.Spacing.surface} {...ui.Gap.related}>
      <div data-stack="x" {...ui.Gap.cluster}>
        <Newspaper data-color="neutral-400" data-size="sm" />
        <h2>{t("profile.newspaper_delivery_email.header")}</h2>
      </div>

      <div data-color="neutral-500">{t("profile.newspaper_delivery_email.hint")}</div>

      <form
        aria-busy={mutation.isLoading}
        data-stack="x"
        onSubmit={mutation.handleSubmit}
        {...bg.Rhythm(400).times(1).style.maxWidth}
        {...ui.Gap.inline}
      >
        <input
          aria-label={t("profile.newspaper_delivery_email.header")}
          className="c-input"
          data-grow="1"
          data-minw="0"
          maxLength={Form.email.pattern.max}
          placeholder={t("profile.newspaper_delivery_email.placeholder")}
          required
          type="email"
          {...bg.Autocomplete.off}
          {...field.input.props}
        />

        {field.changed && (
          <ui.InlineEditActions
            disabled={mutation.isLoading}
            onCancel={bg.exec([field.clear, mutation.reset])}
          />
        )}
      </form>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger">
          {t("profile.newspaper_delivery_email.error")}
        </output>
      )}
    </section>
  );
}
